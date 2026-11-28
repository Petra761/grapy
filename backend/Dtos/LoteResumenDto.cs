namespace Grapy.Api.Dtos;

public record LoteResumenDto(
    Guid Id,
    string Codigo,
    string Productor,
    string Variedad,
    decimal PesoKg,
    DateTimeOffset FechaRecepcion
);
