using Grapy.Api.Dtos;
using Grapy.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Grapy.Api.Controllers;

[ApiController]
[Route("api/publico/lotes")]
public class PublicoLotesController(ILoteService servicio) : ControllerBase
{
    [HttpGet("{id:guid}")]
    [ProducesResponseType<LotePublicoDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LotePublicoDto>> Obtener(
        Guid id,
        CancellationToken cancellationToken
    ) => Ok(await servicio.ObtenerPublicoAsync(id, cancellationToken));
}
