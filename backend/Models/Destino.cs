namespace Grapy.Api.Models;

public class Destino
{
    public Guid Id { get; set; }
    public string Nombre { get; set; } = string.Empty;

    /// <summary>tanque, prensa o barrica.</summary>
    public string Tipo { get; set; } = string.Empty;
}
