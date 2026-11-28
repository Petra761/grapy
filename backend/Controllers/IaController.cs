
using System.Text.Json;
using Grapy.Api.Dtos.IA;
using Grapy.Api.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Grapy.Api.Controllers;

[ApiController]
[Route("api/ia")]
public sealed class IaController(
    IInterpretacionIaService interpretacionIaService,
    ILogger<IaController> logger
) : ControllerBase
{
    [HttpPost("interpretar")]
    [ProducesResponseType<InterpretarResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<InterpretarResponse>> Interpretar(
        [FromBody] InterpretarRequest request,
        CancellationToken cancellationToken
    )
    {
        try
        {
            var respuesta = await interpretacionIaService.InterpretarAsync(
                request,
                cancellationToken
            );

            return Ok(respuesta);
        }
        catch (ArgumentException ex)
        {
            logger.LogWarning(ex, "Datos inválidos al interpretar el texto.");

            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Datos no válidos",
                detail: "El texto es obligatorio."
            );
        }
        catch (HttpRequestException ex)
        {
            logger.LogError(ex, "Error de comunicación con Groq.");

            return Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "IA no disponible",
                detail: "No fue posible comunicarse con el servicio de IA."
            );
        }
        catch (InvalidOperationException ex)
        {
            logger.LogError(ex, "Error durante la interpretación con IA.");

            return Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "IA no disponible",
                detail: "El servicio de IA no pudo interpretar la solicitud."
            );
        }
        catch (JsonException ex)
        {
            logger.LogError(ex, "Groq devolvió una respuesta JSON inválida.");

            return Problem(
                statusCode: StatusCodes.Status503ServiceUnavailable,
                title: "IA no disponible",
                detail: "El servicio de IA devolvió una respuesta inválida."
            );
        }
    }
}
