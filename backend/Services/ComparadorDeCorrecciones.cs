using Grapy.Api.Dtos;
using Grapy.Api.Dtos.IA;

namespace Grapy.Api.Services;

/// <summary>
/// Compara la propuesta de la IA con el lote guardado y devuelve los campos que la persona cambió.
/// </summary>
public static class ComparadorDeCorrecciones
{
    public static string[] Comparar(InterpretarResponse propuesta, CrearLoteDto lote)
    {
        var corregidos = new List<string>();

        if (propuesta.Productor.Id != lote.ProductorId)
        {
            corregidos.Add("productor");
        }

        if (!MismoTexto(propuesta.Vinedo.Valor, lote.Vinedo))
        {
            corregidos.Add("vinedo");
        }

        if (!MismoTexto(propuesta.Zona.Valor, lote.Zona))
        {
            corregidos.Add("zona");
        }

        if (propuesta.Variedad.Id != lote.VariedadId)
        {
            corregidos.Add("variedad");
        }

        if (propuesta.PesoKg.Valor != lote.PesoKg)
        {
            corregidos.Add("pesoKg");
        }

        if (propuesta.Destino.Id != lote.DestinoId)
        {
            corregidos.Add("destino");
        }

        return [.. corregidos];
    }

    private static bool MismoTexto(string? a, string? b) =>
        string.Equals(Normalizar(a), Normalizar(b), StringComparison.OrdinalIgnoreCase);

    /// <summary>Quita espacios sobrantes. Vacío equivale a null.</summary>
    private static string? Normalizar(string? texto)
    {
        if (string.IsNullOrWhiteSpace(texto))
        {
            return null;
        }

        return string.Join(' ', texto.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
    }
}
