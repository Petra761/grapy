using Grapy.Api.Dtos;
using Grapy.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace Grapy.Api.Controllers;

[ApiController]
[Route("api/lotes")]
public class LotesController(ILoteService servicio) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<LoteResumenDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<LoteResumenDto>>> Listar(
        CancellationToken cancellationToken
    ) => Ok(await servicio.ListarAsync(cancellationToken));

    [HttpGet("{id:guid}")]
    [ProducesResponseType<LoteDetalleDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<LoteDetalleDto>> Obtener(
        Guid id,
        CancellationToken cancellationToken
    ) => Ok(await servicio.ObtenerAsync(id, cancellationToken));

    [HttpPost]
    [ProducesResponseType<LoteDetalleDto>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<LoteDetalleDto>> Crear(
        CrearLoteDto datos,
        CancellationToken cancellationToken
    )
    {
        var lote = await servicio.CrearAsync(datos, cancellationToken);
        return CreatedAtAction(nameof(Obtener), new { id = lote.Id }, lote);
    }

    [HttpPost("{id:guid}/movimientos")]
    [ProducesResponseType<LoteDetalleDto>(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<LoteDetalleDto>> RegistrarMovimiento(
        Guid id,
        CrearMovimientoDto datos,
        CancellationToken cancellationToken
    )
    {
        var lote = await servicio.RegistrarMovimientoAsync(id, datos, cancellationToken);
        return CreatedAtAction(nameof(Obtener), new { id }, lote);
    }
}
