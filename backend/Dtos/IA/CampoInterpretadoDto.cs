
namespace Grapy.Api.Dtos.IA;

public class CampoInterpretadoDto
{
    public string? Valor { get; set; }

    public Guid? Id { get; set; }

    public double? Confianza { get; set; }

    public bool PorVerificar { get; set; }
}
