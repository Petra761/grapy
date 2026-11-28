using System.Globalization;
using System.Text;
using Grapy.Api.Dtos;

namespace Grapy.Api.Services;

/// <summary>
/// Busca un valor propuesto por la IA en una lista (productores, variedades, destinos o zonas).
/// No distingue mayúsculas, tildes ni espacios sobrantes.
/// </summary>
public static class CoincidenciaConCatalogos
{
    /// <summary>
    /// Devuelve las coincidencias exactas; si no hay, las que contienen o están contenidas en el valor
    /// (por ejemplo, "Don Mario Vargas" y "Mario Vargas"). Una sola coincidencia es un resultado claro.
    /// </summary>
    public static List<ElementoCatalogoDto> Buscar(
        string valor,
        IReadOnlyList<ElementoCatalogoDto> lista
    )
    {
        var buscado = Normalizar(valor);
        if (buscado.Length == 0)
        {
            return [];
        }

        var exactas = lista.Where(e => Normalizar(e.Nombre) == buscado).ToList();
        if (exactas.Count > 0)
        {
            return exactas;
        }

        return lista
            .Where(e =>
            {
                var nombre = Normalizar(e.Nombre);
                return buscado.Contains(nombre) || nombre.Contains(buscado);
            })
            .ToList();
    }

    public static bool EsExacta(string valor, ElementoCatalogoDto elemento) =>
        Normalizar(valor) == Normalizar(elemento.Nombre);

    /// <summary>Minúsculas, sin tildes y con un solo espacio entre palabras.</summary>
    private static string Normalizar(string texto)
    {
        var descompuesto = texto.Normalize(NormalizationForm.FormD);
        var sinTildes = new StringBuilder(descompuesto.Length);
        foreach (var caracter in descompuesto)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(caracter) != UnicodeCategory.NonSpacingMark)
            {
                sinTildes.Append(caracter);
            }
        }

        var palabras = sinTildes
            .ToString()
            .Normalize(NormalizationForm.FormC)
            .ToLowerInvariant()
            .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        return string.Join(' ', palabras);
    }
}
