namespace Grapy.Api.Models;

public class Movimiento
{
    public Guid Id { get; set; }
    public Guid LoteId { get; set; }
    public Lote Lote { get; set; } = null!;

    /// <summary>Vacío solo en el movimiento de recepción.</summary>
    public Guid? OrigenId { get; set; }
    public Destino? Origen { get; set; }

    public Guid DestinoId { get; set; }
    public Destino Destino { get; set; } = null!;
    public decimal Kg { get; set; }
    public DateTimeOffset Fecha { get; set; }
}
