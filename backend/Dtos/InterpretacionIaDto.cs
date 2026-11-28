namespace Grapy.Api.Dtos;

/// <summary>
/// Respuesta de POST /api/ia/interpretar y formato de ia_registros.json_salida.
/// Compartido con Kevin: no se cambia sin avisar.
/// </summary>
public record InterpretacionIaDto(
    Guid RegistroIaId,
    CampoInterpretadoDto<string?> Productor,
    CampoInterpretadoDto<string?> Vinedo,
    CampoInterpretadoDto<string?> Zona,
    CampoInterpretadoDto<string?> Variedad,
    CampoInterpretadoDto<decimal?> PesoKg,
    CampoInterpretadoDto<string?> Destino,
    IReadOnlyList<string> Faltantes,
    IReadOnlyList<string> Ambiguedades
);
