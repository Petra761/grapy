using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Grapy.Api.Dtos.IA;
using Grapy.Api.Services.Prompts;

namespace Grapy.Api.Services;

public class InterpretacionIaService : IInterpretacionIaService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;
    private readonly ILogger<InterpretacionIaService> _logger;

    private const string GroqUrl = "https://api.groq.com/openai/v1/chat/completions";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
    };

    public InterpretacionIaService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<InterpretacionIaService> logger
    )
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    /// <summary>
    /// Interpreta el texto con Groq. Los fallos de la IA se devuelven como 503 con mensaje en español.
    /// </summary>
    public async Task<InterpretarResponse> InterpretarAsync(
        InterpretarRequest request,
        CancellationToken cancellationToken = default
    )
    {
        if (string.IsNullOrWhiteSpace(request.Texto))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El texto es obligatorio.");
        }

        try
        {
            return await InterpretarConGroqAsync(request, cancellationToken);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Error de comunicación con Groq.");
            throw ReglaDeNegocioException.NoDisponible(
                "No fue posible comunicarse con el servicio de IA."
            );
        }
        catch (TaskCanceledException ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogError(ex, "Groq no respondió a tiempo.");
            throw ReglaDeNegocioException.NoDisponible(
                "No fue posible comunicarse con el servicio de IA."
            );
        }
        catch (Exception ex) when (ex is JsonException or KeyNotFoundException)
        {
            _logger.LogError(ex, "Groq devolvió una respuesta JSON inválida.");
            throw ReglaDeNegocioException.NoDisponible(
                "El servicio de IA devolvió una respuesta inválida."
            );
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogError(ex, "Error durante la interpretación con IA.");
            throw ReglaDeNegocioException.NoDisponible(
                "El servicio de IA no pudo interpretar la solicitud."
            );
        }
    }

    private async Task<InterpretarResponse> InterpretarConGroqAsync(
        InterpretarRequest request,
        CancellationToken cancellationToken
    )
    {
        // Las claves corresponden a Groq__ApiKey y Groq__Model del .env.
        var apiKey = _configuration["Groq:ApiKey"];
        var modelo = _configuration["Groq:Model"];

        if (string.IsNullOrWhiteSpace(apiKey) || string.IsNullOrWhiteSpace(modelo))
        {
            throw new InvalidOperationException("La configuración de Groq está incompleta.");
        }

        var prompt = InterpretacionPrompt.Construir(request.Texto);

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

        using var response = await _httpClient.SendAsync(httpRequest, cancellationToken);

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

        var mensaje = choices[0].GetProperty("message");

        var contenidoIa = mensaje.GetProperty("content").GetString();

        if (string.IsNullOrWhiteSpace(contenidoIa))
        {
            throw new InvalidOperationException("Groq devolvió una respuesta vacía.");
        }

        var json = ExtraerJson(contenidoIa);

        var datosExtraidos = JsonSerializer.Deserialize<DatosExtraidosDto>(json, JsonOptions);

        if (datosExtraidos is null)
        {
            throw new InvalidOperationException(
                "No se pudieron interpretar los datos devueltos por Groq."
            );
        }

        return ConstruirRespuesta(datosExtraidos);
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

    private static InterpretarResponse ConstruirRespuesta(DatosExtraidosDto datos)
    {
        var respuesta = new InterpretarResponse
        {
            Productor = CrearCampo(datos.Productor),
            Vinedo = CrearCampo(datos.Vinedo),
            Zona = CrearCampo(datos.Zona),
            Variedad = CrearCampo(datos.Variedad),

            PesoKg = new PesoInterpretadoDto
            {
                Valor = datos.PesoKg,
                Id = null,
                Confianza = null,
                PorVerificar = false,
            },

            Destino = CrearCampo(datos.Destino),
        };

        AgregarFaltantes(respuesta, datos);

        return respuesta;
    }

    private static CampoInterpretadoDto CrearCampo(string? valor)
    {
        return new CampoInterpretadoDto
        {
            Valor = valor,
            Id = null,
            Confianza = null,
            PorVerificar = false,
        };
    }

    private static void AgregarFaltantes(InterpretarResponse respuesta, DatosExtraidosDto datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Productor))
            respuesta.Faltantes.Add("productor");

        if (string.IsNullOrWhiteSpace(datos.Vinedo))
            respuesta.Faltantes.Add("vinedo");

        if (string.IsNullOrWhiteSpace(datos.Zona))
            respuesta.Faltantes.Add("zona");

        if (string.IsNullOrWhiteSpace(datos.Variedad))
            respuesta.Faltantes.Add("variedad");

        if (datos.PesoKg is null)
            respuesta.Faltantes.Add("pesoKg");

        if (string.IsNullOrWhiteSpace(datos.Destino))
            respuesta.Faltantes.Add("destino");
    }
}
