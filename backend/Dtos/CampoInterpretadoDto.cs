namespace Grapy.Api.Dtos;

/// <summary>
/// Un campo propuesto por la IA. Compartido con POST /api/ia/interpretar (Kevin).
/// </summary>
public record CampoInterpretadoDto<T>(T Valor, Guid? Id, double Confianza, bool PorVerificar);
