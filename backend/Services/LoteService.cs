using System.Globalization;
using System.Text.Json;
using Grapy.Api.Dtos;
using Grapy.Api.Dtos.IA;
using Grapy.Api.Models;
using Grapy.Api.Repositories;

namespace Grapy.Api.Services;

public class LoteService(ILoteRepository repositorio) : ILoteService
{
    private const string OrigenManual = "Manual";
    private const string OrigenIa = "IA";

    // Límite de numeric(10,2).
    private const decimal PesoMaximo = 100_000_000m;

    public async Task<LoteDetalleDto> CrearAsync(
        CrearLoteDto datos,
        CancellationToken cancellationToken
    )
    {
        // [Required] en el DTO garantiza que estos campos llegan con valor.
        var productorId = datos.ProductorId!.Value;
        var variedadId = datos.VariedadId!.Value;
        var destinoId = datos.DestinoId!.Value;
        var zona = ValidarZona(datos.Zona!);
        var peso = ValidarKg(datos.PesoKg!.Value, "El peso");

        if (!await repositorio.ExisteProductorAsync(productorId, cancellationToken))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El productor no existe.");
        }

        if (!await repositorio.ExisteVariedadAsync(variedadId, cancellationToken))
        {
            throw ReglaDeNegocioException.DatosNoValidos("La variedad no existe.");
        }

        if (!await repositorio.ExisteDestinoAsync(destinoId, cancellationToken))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El destino no existe.");
        }

        var lote = new Lote
        {
            ProductorId = productorId,
            VariedadId = variedadId,
            Zona = zona,
            Vinedo = VacioANulo(datos.Vinedo),
            PesoKg = peso,
            Observaciones = VacioANulo(datos.Observaciones),
            OrigenRegistro = datos.RegistroIaId is null ? OrigenManual : OrigenIa,
            // Movimiento de recepción: sin origen y con todo el peso.
            Movimientos = [new Movimiento { DestinoId = destinoId, Kg = peso }],
        };

        var id = await repositorio.EnTransaccionAsync(
            async () =>
            {
                if (datos.RegistroIaId is Guid registroIaId)
                {
                    await VincularRegistroIaAsync(registroIaId, lote, datos, cancellationToken);
                }

                repositorio.Agregar(lote);
                await repositorio.GuardarCambiosAsync(cancellationToken);
                return lote.Id;
            },
            cancellationToken
        );

        return await ObtenerAsync(id, cancellationToken);
    }

    public async Task<LoteDetalleDto> RegistrarMovimientoAsync(
        Guid loteId,
        CrearMovimientoDto datos,
        CancellationToken cancellationToken
    )
    {
        // [Required] en el DTO garantiza que estos campos llegan con valor.
        var origenId = datos.OrigenId!.Value;
        var destinoId = datos.DestinoId!.Value;
        var kg = ValidarKg(datos.Kg!.Value, "La cantidad");

        if (origenId == destinoId)
        {
            throw ReglaDeNegocioException.DatosNoValidos(
                "El origen y el destino deben ser distintos."
            );
        }

        if (!await repositorio.ExisteDestinoAsync(origenId, cancellationToken))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El origen no existe.");
        }

        if (!await repositorio.ExisteDestinoAsync(destinoId, cancellationToken))
        {
            throw ReglaDeNegocioException.DatosNoValidos("El destino no existe.");
        }

        await repositorio.EnTransaccionAsync(
            async () =>
            {
                // Bloquear el lote serializa los traslados: el saldo no puede quedar negativo.
                if (!await repositorio.BloquearLoteAsync(loteId, cancellationToken))
                {
                    throw ReglaDeNegocioException.NoEncontrado("No existe el lote.");
                }

                var saldo = await repositorio.SaldoEnDestinoAsync(
                    loteId,
                    origenId,
                    cancellationToken
                );
                if (kg > saldo)
                {
                    throw ReglaDeNegocioException.Conflicto(
                        $"El lote solo tiene {saldo.ToString("0.##", CultureInfo.InvariantCulture)} kg en el origen."
                    );
                }

                repositorio.Agregar(
                    new Movimiento
                    {
                        LoteId = loteId,
                        OrigenId = origenId,
                        DestinoId = destinoId,
                        Kg = kg,
                    }
                );
                await repositorio.GuardarCambiosAsync(cancellationToken);
                return true;
            },
            cancellationToken
        );

        return await ObtenerAsync(loteId, cancellationToken);
    }

    public async Task<IReadOnlyList<LoteResumenDto>> ListarAsync(
        CancellationToken cancellationToken
    )
    {
        var lotes = await repositorio.ListarAsync(cancellationToken);
        return lotes
            .Select(l => new LoteResumenDto(
                l.Id,
                l.Codigo,
                l.Productor.Nombre,
                l.Variedad.Nombre,
                l.PesoKg,
                l.FechaRecepcion
            ))
            .ToList();
    }

    public async Task<LoteDetalleDto> ObtenerAsync(Guid id, CancellationToken cancellationToken)
    {
        var lote = await ObtenerExistenteAsync(id, cancellationToken);
        var movimientos = OrdenarMovimientos(lote);

        return new LoteDetalleDto(
            lote.Id,
            lote.Codigo,
            lote.Productor.Nombre,
            lote.Variedad.Nombre,
            lote.PesoKg,
            lote.FechaRecepcion,
            lote.Zona,
            lote.Vinedo,
            lote.Observaciones,
            lote.OrigenRegistro,
            CalcularSaldos(movimientos),
            movimientos
                .Select(m => new MovimientoDto(m.Origen?.Nombre, m.Destino.Nombre, m.Kg, m.Fecha))
                .ToList()
        );
    }

    public async Task<LotePublicoDto> ObtenerPublicoAsync(
        Guid id,
        CancellationToken cancellationToken
    )
    {
        var lote = await ObtenerExistenteAsync(id, cancellationToken);

        return new LotePublicoDto(
            lote.Codigo,
            lote.Productor.Nombre,
            lote.Vinedo,
            lote.Zona,
            lote.Variedad.Nombre,
            lote.FechaRecepcion,
            OrdenarMovimientos(lote)
                .Select(m => new PasoRecorridoDto(m.Origen?.Nombre, m.Destino.Nombre, m.Fecha))
                .ToList()
        );
    }

    /// <summary>Valida que kg sea mayor que 0, con 2 decimales como máximo y dentro de numeric(10,2).</summary>
    internal static decimal ValidarKg(decimal kg, string campo)
    {
        if (kg <= 0)
        {
            throw ReglaDeNegocioException.DatosNoValidos($"{campo} debe ser mayor que 0.");
        }

        if (decimal.Round(kg, 2) != kg)
        {
            throw ReglaDeNegocioException.DatosNoValidos(
                $"{campo} admite como máximo 2 decimales."
            );
        }

        if (kg >= PesoMaximo)
        {
            throw ReglaDeNegocioException.DatosNoValidos(
                $"{campo} debe ser menor que 100.000.000 kg."
            );
        }

        return kg;
    }

    private async Task VincularRegistroIaAsync(
        Guid registroIaId,
        Lote lote,
        CrearLoteDto datos,
        CancellationToken cancellationToken
    )
    {
        // Bloquea la fila: dos lotes no pueden usar el mismo registro a la vez.
        var registro = await repositorio.ObtenerRegistroIaBloqueadoAsync(
            registroIaId,
            cancellationToken
        ) ?? throw ReglaDeNegocioException.DatosNoValidos("El registro de IA no existe.");

        if (registro.JsonSalida is null)
        {
            throw ReglaDeNegocioException.DatosNoValidos(
                "El registro de IA corresponde a un intento fallido."
            );
        }

        if (registro.LoteId is not null)
        {
            throw ReglaDeNegocioException.Conflicto("El registro de IA ya se usó en otro lote.");
        }

        var propuesta = JsonSerializer.Deserialize<InterpretarResponse>(
            registro.JsonSalida,
            JsonSerializerOptions.Web
        ) ?? throw new InvalidOperationException("json_salida del registro de IA está vacío.");

        registro.Lote = lote;
        registro.CamposCorregidos = ComparadorDeCorrecciones.Comparar(propuesta, datos);
    }

    private async Task<Lote> ObtenerExistenteAsync(Guid id, CancellationToken cancellationToken) =>
        await repositorio.ObtenerDetalleAsync(id, cancellationToken)
        ?? throw ReglaDeNegocioException.NoEncontrado("No existe el lote.");

    /// <summary>Del más antiguo al más reciente; la recepción va primero.</summary>
    private static List<Movimiento> OrdenarMovimientos(Lote lote) =>
        lote.Movimientos.OrderBy(m => m.Fecha).ThenBy(m => m.OrigenId is not null).ToList();

    /// <summary>Kg que entraron menos kg que salieron, por destino. Solo saldos mayores que 0.</summary>
    private static List<SaldoDto> CalcularSaldos(List<Movimiento> movimientos) =>
        movimientos
            .Select(m => (Destino: m.Destino, Kg: m.Kg))
            .Concat(
                movimientos
                    .Where(m => m.Origen is not null)
                    .Select(m => (Destino: m.Origen!, Kg: -m.Kg))
            )
            .GroupBy(x => x.Destino.Id)
            .Select(g => new SaldoDto(g.Key, g.First().Destino.Nombre, g.Sum(x => x.Kg)))
            .Where(s => s.Kg > 0)
            .OrderBy(s => s.Destino)
            .ToList();

    private static string ValidarZona(string zona)
    {
        var limpia = zona.Trim();
        if (!Zonas.Todas.Contains(limpia))
        {
            throw ReglaDeNegocioException.DatosNoValidos(
                $"La zona debe ser una de estas: {string.Join(", ", Zonas.Todas)}."
            );
        }

        return limpia;
    }

    private static string? VacioANulo(string? texto) =>
        string.IsNullOrWhiteSpace(texto) ? null : texto.Trim();
}
