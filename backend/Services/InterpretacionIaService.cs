using System.Diagnostics;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Grapy.Api.Dtos;
using Grapy.Api.Dtos.IA;
using Grapy.Api.Models;
using Grapy.Api.Repositories;
using Grapy.Api.Services.Prompts;

namespace Grapy.Api.Services;

/// <summary>
/// Interpreta el texto de una recepción con Groq, compara lo extraído con las listas
/// y guarda cada intento en ia_registros. No guarda lotes.
/// </summary>
public class InterpretacionIaService(
    HttpClient httpClient,
    IConfiguration configuration,
    ICatalogoRepository catalogos,
    IIaRegistroRepository registros,
    ILogger<InterpretacionIaService> logger
) : IInterpretacionIaService
{
    private const string GroqUrl = "https://api.groq.com/openai/v1/chat/completions";
    private const string ModeloSinConfigurar = "sin configurar";

    /// <summary>Por debajo de este valor, el campo queda por verificar.</summary>
    private const double ConfianzaMinima = 0.8;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        NumberHandling = JsonNumberHandling.AllowReadingFromString,
    };

    public async Task<InterpretarResponse> InterpretarAsync(
        InterpretarRequest request,
        CancellationToken cancellationToken = default
    )
    {
        if (string.IsNullOrWhiteSpace(request.Texto))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El texto es obligatorio.");
        }

        // Las claves corresponden a Groq__ApiKey y Groq__Model del .env.
        var apiKey = configuration["Groq:ApiKey"];
        var modelo = configuration["Groq:Model"];

        var registro = new IaRegistro
        {
            // El id se fija aquí porque también va dentro de json_salida.
            Id = Guid.NewGuid(),
            TextoEntrada = request.Texto,
            Modelo = string.IsNullOrWhiteSpace(modelo) ? ModeloSinConfigurar : modelo,
        };

        var cronometro = Stopwatch.StartNew();
        DatosExtraidosDto datos;
        try
        {
            datos = await ExtraerConGroqAsync(request.Texto, apiKey, modelo, cancellationToken);
        }
        catch (Exception ex) when (MensajeDeFallo(ex, cancellationToken) is string mensaje)
        {
            logger.LogError(ex, "Falló la interpretación con IA.");
            registro.Error = ex.Message;
            registro.LatenciaMs = (int)cronometro.ElapsedMilliseconds;
            await registros.AgregarAsync(registro, cancellationToken);
            throw ReglaDeNegocioException.NoDisponible(mensaje);
        }

        registro.LatenciaMs = (int)cronometro.ElapsedMilliseconds;

        var respuesta = await ConstruirRespuestaAsync(registro.Id, datos, cancellationToken);
        registro.JsonSalida = JsonSerializer.Serialize(respuesta, JsonSerializerOptions.Web);
        await registros.AgregarAsync(registro, cancellationToken);

        return respuesta;
    }

    /// <summary>Mensaje en español para un fallo de la IA, o null si no es un fallo de la IA.</summary>
    private static string? MensajeDeFallo(Exception ex, CancellationToken cancellationToken) =>
        ex switch
        {
            HttpRequestException => "No fue posible comunicarse con el servicio de IA.",
            TaskCanceledException when !cancellationToken.IsCancellationRequested =>
                "No fue posible comunicarse con el servicio de IA.",
            JsonException or KeyNotFoundException =>
                "El servicio de IA devolvió una respuesta inválida.",
            InvalidOperationException => "El servicio de IA no pudo interpretar la solicitud.",
            _ => null,
        };

    private async Task<DatosExtraidosDto> ExtraerConGroqAsync(
        string texto,
        string? apiKey,
        string? modelo,
        CancellationToken cancellationToken
    )
    {
        if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(modelo))
        {
            throw new InvalidOperationException("La configuración de Groq está incompleta.");
        }

        // Solo se envía el texto y la lista de zonas que lleva el prompt.
        var prompt = InterpretacionPrompt.Construir(texto);

        using var httpRequest = new HttpRequestMessage(HttpMethod.Post, GroqUrl);
        httpRequest.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        httpRequest.Content = JsonContent.Create(
            new
            {
                model = modelo,
                messages = new[]
                {
                    new
                    {
                        role = "system",
                        content = "Devuelve exclusivamente un objeto JSON válido.",
                    },
                    new { role = "user", content = prompt },
                },
                temperature = 0,
            }
        );

        using var response = await httpClient.SendAsync(httpRequest, cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            throw new HttpRequestException(
                $"Groq respondió con el estado HTTP {(int)response.StatusCode}."
            );
        }

        var contenido = await response.Content.ReadAsStringAsync(cancellationToken);

        using var documento = JsonDocument.Parse(contenido);
        var root = documento.RootElement;

        if (!root.TryGetProperty("choices", out var choices) || choices.GetArrayLength() == 0)
        {
            throw new InvalidOperationException("Groq no devolvió ninguna respuesta.");
        }

        var contenidoIa = choices[0].GetProperty("message").GetProperty("content").GetString();

        if (string.IsNullOrWhiteSpace(contenidoIa))
        {
            throw new InvalidOperationException("Groq devolvió una respuesta vacía.");
        }

        return JsonSerializer.Deserialize<DatosExtraidosDto>(ExtraerJson(contenidoIa), JsonOptions)
            ?? throw new InvalidOperationException(
                "No se pudieron interpretar los datos devueltos por Groq."
            );
    }

    private static string ExtraerJson(string contenido)
    {
        var inicio = contenido.IndexOf('{');
        var fin = contenido.LastIndexOf('}');

        if (inicio < 0 || fin < inicio)
        {
            throw new JsonException("La respuesta de Groq no contiene un objeto JSON válido.");
        }

        return contenido.Substring(inicio, fin - inicio + 1);
    }

    private async Task<InterpretarResponse> ConstruirRespuestaAsync(
        Guid registroIaId,
        DatosExtraidosDto datos,
        CancellationToken cancellationToken
    )
    {
        // Consultas en serie: un DbContext no admite operaciones simultáneas.
        var productores = (await catalogos.ListarProductoresAsync(cancellationToken))
            .Select(p => new ElementoCatalogoDto(p.Id, p.Nombre))
            .ToList();
        var variedades = (await catalogos.ListarVariedadesAsync(cancellationToken))
            .Select(v => new ElementoCatalogoDto(v.Id, v.Nombre))
            .ToList();
        var destinos = (await catalogos.ListarDestinosAsync(cancellationToken))
            .Select(d => new ElementoCatalogoDto(d.Id, d.Nombre))
            .ToList();
        var zonas = Zonas.Todas.Select(z => new ElementoCatalogoDto(Guid.Empty, z)).ToList();

        var respuesta = new InterpretarResponse { RegistroIaId = registroIaId };
        respuesta.Ambiguedades.AddRange(
            (datos.Ambiguedades ?? [])
                .Where(a => !string.IsNullOrWhiteSpace(a))
                .Select(a => a.Trim())
        );

        respuesta.Productor = CampoConLista(
            "productor",
            datos.Productor,
            productores,
            true,
            respuesta
        );
        respuesta.Vinedo = CampoLibre("vinedo", datos.Vinedo, respuesta);
        respuesta.Zona = CampoConLista("zona", datos.Zona, zonas, false, respuesta);
        respuesta.Variedad = CampoConLista("variedad", datos.Variedad, variedades, true, respuesta);
        respuesta.PesoKg = CampoPeso(datos.PesoKg, respuesta);
        respuesta.Destino = CampoConLista("destino", datos.Destino, destinos, true, respuesta);

        return respuesta;
    }

    /// <summary>
    /// Campo que se compara con una lista. Con una coincidencia clara se usa el nombre de la lista
    /// (y su id, si lo tiene). Sin coincidencia, o si no es exacta, queda por verificar.
    /// </summary>
    private static CampoInterpretadoDto CampoConLista(
        string campo,
        ValorExtraidoDto<string>? extraido,
        IReadOnlyList<ElementoCatalogoDto> lista,
        bool conId,
        InterpretarResponse respuesta
    )
    {
        var valor = Limpiar(extraido?.Valor);
        if (valor is null)
        {
            respuesta.Faltantes.Add(campo);
            return new CampoInterpretadoDto();
        }

        var confianza = Acotar(extraido!.Confianza);
        var candidatos = CoincidenciaConCatalogos.Buscar(valor, lista);

        if (candidatos.Count == 1)
        {
            var elegido = candidatos[0];
            return new CampoInterpretadoDto
            {
                Valor = elegido.Nombre,
                Id = conId ? elegido.Id : null,
                Confianza = confianza,
                PorVerificar =
                    !CoincidenciaConCatalogos.EsExacta(valor, elegido) || EsBaja(confianza),
            };
        }

        if (candidatos.Count > 1)
        {
            var opciones = string.Join(", ", candidatos.Select(c => c.Nombre));
            respuesta.Ambiguedades.Add(
                $"\"{valor}\" ({campo}) coincide con varias opciones: {opciones}."
            );
        }

        return new CampoInterpretadoDto
        {
            Valor = valor,
            Confianza = confianza,
            PorVerificar = true,
        };
    }

    /// <summary>Campo sin lista (viñedo): solo cuenta la confianza.</summary>
    private static CampoInterpretadoDto CampoLibre(
        string campo,
        ValorExtraidoDto<string>? extraido,
        InterpretarResponse respuesta
    )
    {
        var valor = Limpiar(extraido?.Valor);
        if (valor is null)
        {
            respuesta.Faltantes.Add(campo);
            return new CampoInterpretadoDto();
        }

        var confianza = Acotar(extraido!.Confianza);
        return new CampoInterpretadoDto
        {
            Valor = valor,
            Confianza = confianza,
            PorVerificar = EsBaja(confianza),
        };
    }

    /// <summary>Peso: además de la confianza, queda por verificar si no es un peso válido.</summary>
    private static PesoInterpretadoDto CampoPeso(
        ValorExtraidoDto<decimal?>? extraido,
        InterpretarResponse respuesta
    )
    {
        if (extraido?.Valor is not decimal peso)
        {
            respuesta.Faltantes.Add("pesoKg");
            return new PesoInterpretadoDto();
        }

        var confianza = Acotar(extraido.Confianza);
        var invalido = peso <= 0 || decimal.Round(peso, 2) != peso;
        return new PesoInterpretadoDto
        {
            Valor = peso,
            Confianza = confianza,
            PorVerificar = invalido || EsBaja(confianza),
        };
    }

    private static string? Limpiar(string? texto) =>
        string.IsNullOrWhiteSpace(texto) ? null : texto.Trim();

    /// <summary>La confianza la declara el modelo: se limita a 0..1.</summary>
    private static double? Acotar(double? confianza) =>
        confianza is double c ? Math.Clamp(c, 0, 1) : null;

    /// <summary>Sin confianza declarada también queda por verificar.</summary>
    private static bool EsBaja(double? confianza) =>
        confianza is not double c || c < ConfianzaMinima;
}
