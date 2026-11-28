namespace Grapy.Api.Dtos;

public record LoteDetalleDto(
    Guid Id,
    string Codigo,
    string Productor,
    string Variedad,
    decimal PesoKg,
    DateTimeOffset FechaRecepcion,
    string Zona,
    string? Vinedo,
    string? Observaciones,
    string OrigenRegistro,
    IReadOnlyList<SaldoDto> Saldos,
    IReadOnlyList<MovimientoDto> Movimientos
);
