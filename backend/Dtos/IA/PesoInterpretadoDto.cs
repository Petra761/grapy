
namespace Grapy.Api.Dtos.IA;

public class PesoInterpretadoDto
{
    public decimal? Valor { get; set; }
    public Guid? Id { get; set; }
    public double? Confianza { get; set; }
    public bool PorVerificar { get; set; }
}
