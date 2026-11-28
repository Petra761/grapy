namespace Grapy.Api.Dtos.IA;

/// <summary>Un campo tal como lo devuelve el modelo, antes de compararlo con las listas.</summary>
public class ValorExtraidoDto<T>
{
    public T? Valor { get; set; }

    /// <summary>Confianza declarada por el modelo, entre 0 y 1. No está calibrada.</summary>
    public double? Confianza { get; set; }
}
