using Grapy.Api.Dtos;
using Grapy.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Grapy.Api.Controllers;

[ApiController]
[Route("api/catalogos")]
public class CatalogosController(ICatalogoService servicio) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<CatalogosDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<CatalogosDto>> Obtener(CancellationToken cancellationToken) =>
        Ok(await servicio.ObtenerAsync(cancellationToken));
}
