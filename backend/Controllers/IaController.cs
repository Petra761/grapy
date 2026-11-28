using Grapy.Api.Dtos.IA;
using Grapy.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Grapy.Api.Controllers;

[ApiController]
[Route("api/ia")]
public sealed class IaController(IInterpretacionIaService interpretacionIaService) : ControllerBase
{
    // Los errores (400 y 503) los convierte ManejadorDeErrores en ProblemDetails.
    [HttpPost("interpretar")]
    [ProducesResponseType<InterpretarResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<InterpretarResponse>> Interpretar(
        [FromBody] InterpretarRequest request,
        CancellationToken cancellationToken
    ) => Ok(await interpretacionIaService.InterpretarAsync(request, cancellationToken));
}
