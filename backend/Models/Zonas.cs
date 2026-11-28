namespace Grapy.Api.Models;

/// <summary>Lista fija de zonas. Debe coincidir con el CHECK de lotes.zona.</summary>
public static class Zonas
{
    public static readonly IReadOnlyList<string> Todas =
    [
        "Uriondo",
        "San Lorenzo",
        "Valle de la Concepción",
    ];
}
