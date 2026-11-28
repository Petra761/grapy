
using System.ComponentModel.DataAnnotations;

namespace Grapy.Api.Dtos.IA;

public class InterpretarRequest
{
    [Required(ErrorMessage = "El texto es obligatorio.")]
    [MinLength(3, ErrorMessage = "El texto debe tener al menos 3 caracteres.")]
    public string Texto { get; set; } = string.Empty;
}
