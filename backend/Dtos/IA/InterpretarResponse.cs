
namespace Grapy.Api.Dtos.IA;

public class InterpretarResponse
{
    public Guid RegistroIaId { get; set; }

    public CampoInterpretadoDto Productor { get; set; } = new();
    public CampoInterpretadoDto Vinedo { get; set; } = new();
    public CampoInterpretadoDto Zona { get; set; } = new();
    public CampoInterpretadoDto Variedad { get; set; } = new();

    public PesoInterpretadoDto PesoKg { get; set; } = new();

    public CampoInterpretadoDto Destino { get; set; } = new();

    public List<string> Faltantes { get; set; } = [];
    public List<string> Ambiguedades { get; set; } = [];
}
