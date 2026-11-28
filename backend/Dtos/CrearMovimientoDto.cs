using System.ComponentModel.DataAnnotations;

namespace Grapy.Api.Dtos;

/// <summary>Entrada de POST /api/lotes/{id}/movimientos (traslado).</summary>
public record CrearMovimientoDto
{
    [Required(ErrorMessage = "El origen es obligatorio.")]
    public Guid? OrigenId { get; init; }

    [Required(ErrorMessage = "El destino es obligatorio.")]
    public Guid? DestinoId { get; init; }

    [Required(ErrorMessage = "Los kg son obligatorios.")]
    public decimal? Kg { get; init; }
}
