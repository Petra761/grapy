namespace Grapy.Api.Models;

public class Lote
{
    public Guid Id { get; set; }

    /// <summary>
    /// Lo genera la base de datos con la secuencia lote_codigo_seq.
    /// Empieza en null para que EF no lo envíe en el INSERT y lea el valor generado.
    /// </summary>
    public string Codigo { get; set; } = null!;

    public Guid ProductorId { get; set; }
    public Productor Productor { get; set; } = null!;
    public Guid VariedadId { get; set; }
    public Variedad Variedad { get; set; } = null!;
    public string Zona { get; set; } = string.Empty;
    public string? Vinedo { get; set; }
    public decimal PesoKg { get; set; }
    public string? Observaciones { get; set; }

    /// <summary>Manual o IA.</summary>
    public string OrigenRegistro { get; set; } = string.Empty;

    public DateTimeOffset FechaRecepcion { get; set; }
    public List<Movimiento> Movimientos { get; set; } = [];
}
