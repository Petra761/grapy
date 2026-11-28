using System.ComponentModel.DataAnnotations;

namespace Grapy.Api.Dtos;

/// <summary>Entrada de POST /api/lotes. Los obligatorios admiten null solo para poder validarlos.</summary>
public record CrearLoteDto
{
    [Required(ErrorMessage = "El productor es obligatorio.")]
    public Guid? ProductorId { get; init; }

    [Required(ErrorMessage = "La variedad es obligatoria.")]
    public Guid? VariedadId { get; init; }

    [Required(ErrorMessage = "La zona es obligatoria.")]
    public string? Zona { get; init; }

    public string? Vinedo { get; init; }

    [Required(ErrorMessage = "El peso es obligatorio.")]
    public decimal? PesoKg { get; init; }

    [Required(ErrorMessage = "El destino es obligatorio.")]
    public Guid? DestinoId { get; init; }

    public string? Observaciones { get; init; }

    public Guid? RegistroIaId { get; init; }
}
