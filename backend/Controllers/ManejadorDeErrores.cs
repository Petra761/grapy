using Grapy.Api.Services;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using Microsoft.AspNetCore.WebUtilities;

namespace Grapy.Api.Controllers;

/// <summary>
/// Errores de la API como ProblemDetails con mensajes en español.
/// </summary>
public class ManejadorDeErrores(
    IProblemDetailsService problemDetails,
    ILogger<ManejadorDeErrores> logger
) : IExceptionHandler
{
    private const string TituloValidacion = "Los datos enviados no son válidos.";
    private const string MensajeFormato =
        "El cuerpo no es JSON válido o un campo tiene un tipo incorrecto.";
    private const string MensajeCuerpoVacio = "Falta el cuerpo de la solicitud.";

    private static readonly Dictionary<int, string> Titulos = new()
    {
        [StatusCodes.Status400BadRequest] = "La solicitud no es válida.",
        [StatusCodes.Status404NotFound] = "No se encontró el recurso.",
        [StatusCodes.Status405MethodNotAllowed] = "Método no permitido.",
        [StatusCodes.Status409Conflict] = "La solicitud entra en conflicto con los datos actuales.",
        [StatusCodes.Status415UnsupportedMediaType] = "Tipo de contenido no admitido.",
        [StatusCodes.Status500InternalServerError] = "Ocurrió un error inesperado.",
        [StatusCodes.Status503ServiceUnavailable] = "Servicio no disponible.",
    };

    // Títulos que .NET pone por defecto y que se traducen.
    private static readonly HashSet<string> TitulosEnIngles =
    [
        "An error occurred while processing your request.",
        "One or more validation errors occurred.",
    ];

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken
    )
    {
        var (estado, detalle) = exception switch
        {
            ReglaDeNegocioException regla => (regla.Estado, regla.Message),
            BadHttpRequestException solicitudInvalida => (solicitudInvalida.StatusCode, null),
            _ => (StatusCodes.Status500InternalServerError, (string?)null),
        };

        if (estado == StatusCodes.Status500InternalServerError)
        {
            logger.LogError(exception, "Error no controlado");
        }

        httpContext.Response.StatusCode = estado;
        return await problemDetails.TryWriteAsync(
            new ProblemDetailsContext
            {
                HttpContext = httpContext,
                Exception = exception,
                ProblemDetails = new ProblemDetails { Status = estado, Detail = detalle },
            }
        );
    }

    /// <summary>Traduce los títulos por defecto de .NET. No toca los títulos propios.</summary>
    public static void TraducirTitulo(ProblemDetailsContext context)
    {
        var detalle = context.ProblemDetails;
        if (detalle.Status is not int estado || !Titulos.TryGetValue(estado, out var titulo))
        {
            return;
        }

        if (
            detalle.Title is null
            || detalle.Title == ReasonPhrases.GetReasonPhrase(estado)
            || TitulosEnIngles.Contains(detalle.Title)
        )
        {
            detalle.Title = titulo;
        }
    }

    /// <summary>Respuesta 400 para validación y JSON mal formado, sin mensajes técnicos en inglés.</summary>
    public static IActionResult CrearRespuestaDeValidacion(ActionContext context)
    {
        var errores = new ModelStateDictionary();
        foreach (var (clave, entrada) in context.ModelState)
        {
            foreach (var error in entrada.Errors)
            {
                errores.AddModelError(clave, TraducirMensaje(clave, error));
            }
        }

        var fabrica =
            context.HttpContext.RequestServices.GetRequiredService<ProblemDetailsFactory>();
        var detalle = fabrica.CreateValidationProblemDetails(
            context.HttpContext,
            errores,
            StatusCodes.Status400BadRequest,
            TituloValidacion
        );

        return new BadRequestObjectResult(detalle)
        {
            ContentTypes = { "application/problem+json" },
        };
    }

    /// <summary>Mensajes en español para los errores de enlace de datos de MVC.</summary>
    public static void ConfigurarMensajes(MvcOptions options)
    {
        // Los campos obligatorios se marcan con [Required] y mensaje en español.
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;

        // Las claves de "errors" usan los nombres del JSON (camelCase).
        options.ModelMetadataDetailsProviders.Add(new SystemTextJsonValidationMetadataProvider());

        var mensajes = options.ModelBindingMessageProvider;
        mensajes.SetValueIsInvalidAccessor(valor => $"El valor '{valor}' no es válido.");
        mensajes.SetAttemptedValueIsInvalidAccessor(
            (valor, campo) => $"El valor '{valor}' no es válido para {campo}."
        );
        mensajes.SetNonPropertyAttemptedValueIsInvalidAccessor(valor =>
            $"El valor '{valor}' no es válido."
        );
        mensajes.SetUnknownValueIsInvalidAccessor(campo => $"El valor de {campo} no es válido.");
        mensajes.SetNonPropertyUnknownValueIsInvalidAccessor(() => "El valor no es válido.");
        mensajes.SetValueMustNotBeNullAccessor(valor => $"El valor '{valor}' no es válido.");
        mensajes.SetValueMustBeANumberAccessor(campo => $"{campo} debe ser un número.");
        mensajes.SetNonPropertyValueMustBeANumberAccessor(() => "El valor debe ser un número.");
        mensajes.SetMissingBindRequiredValueAccessor(campo => $"Falta el valor de {campo}.");
        mensajes.SetMissingKeyOrValueAccessor(() => "Falta un valor obligatorio.");
        mensajes.SetMissingRequestBodyRequiredValueAccessor(() => MensajeCuerpoVacio);
    }

    private static string TraducirMensaje(string clave, ModelError error)
    {
        // Las claves que empiezan por '$' vienen del lector de JSON (por ejemplo "$.pesoKg").
        if (error.Exception is not null || clave.StartsWith('$'))
        {
            return MensajeFormato;
        }

        if (clave.Length == 0)
        {
            return MensajeCuerpoVacio;
        }

        return string.IsNullOrWhiteSpace(error.ErrorMessage) ? MensajeFormato : error.ErrorMessage;
    }
}
