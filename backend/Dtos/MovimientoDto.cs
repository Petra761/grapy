namespace Grapy.Api.Dtos;

public record MovimientoDto(string? Origen, string Destino, decimal Kg, DateTimeOffset Fecha);
