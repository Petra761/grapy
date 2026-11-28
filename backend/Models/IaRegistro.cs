namespace Grapy.Api.Models;

public class IaRegistro
{
    public Guid Id { get; set; }
    public string TextoEntrada { get; set; } = string.Empty;

    /// <summary>Respuesta propuesta a la persona, en JSON. Vacía si la IA falló.</summary>
    public string? JsonSalida { get; set; }

    public string? Error { get; set; }
    public string Modelo { get; set; } = string.Empty;
    public int LatenciaMs { get; set; }
    public DateTimeOffset CreadoEn { get; set; }

    /// <summary>Con valor: la propuesta terminó en un lote guardado.</summary>
    public Guid? LoteId { get; set; }
    public Lote? Lote { get; set; }

    /// <summary>Vacío si no hay lote. Arreglo sin elementos: no se corrigió nada.</summary>
    public string[]? CamposCorregidos { get; set; }
}
