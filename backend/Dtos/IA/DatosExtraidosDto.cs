namespace Grapy.Api.Dtos.IA;

/// <summary>Respuesta del modelo. Es interna: no sale de la API.</summary>
public class DatosExtraidosDto
{
    public ValorExtraidoDto<string>? Productor { get; set; }

    public ValorExtraidoDto<string>? Vinedo { get; set; }

    public ValorExtraidoDto<string>? Zona { get; set; }

    public ValorExtraidoDto<string>? Variedad { get; set; }

    public ValorExtraidoDto<decimal?>? PesoKg { get; set; }

    public ValorExtraidoDto<string>? Destino { get; set; }

    public List<string>? Ambiguedades { get; set; }
}
