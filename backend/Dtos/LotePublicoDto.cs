namespace Grapy.Api.Dtos;

/// <summary>Vista pública del QR: sin pesos, observaciones ni datos de la IA.</summary>
public record LotePublicoDto(
    string Codigo,
    string Productor,
    string? Vinedo,
    string Zona,
    string Variedad,
    DateTimeOffset FechaRecepcion,
    IReadOnlyList<PasoRecorridoDto> Recorrido
);
