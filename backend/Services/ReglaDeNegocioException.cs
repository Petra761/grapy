namespace Grapy.Api.Services;

/// <summary>
/// Error esperado de una regla de negocio. ManejadorDeErrores lo convierte en ProblemDetails.
/// </summary>
public class ReglaDeNegocioException : Exception
{
    private ReglaDeNegocioException(int estado, string mensaje)
        : base(mensaje)
    {
        Estado = estado;
    }

    /// <summary>Código HTTP con el que se responde.</summary>
    public int Estado { get; }

    public static ReglaDeNegocioException DatosNoValidos(string mensaje) =>
        new(StatusCodes.Status400BadRequest, mensaje);

    public static ReglaDeNegocioException NoEncontrado(string mensaje) =>
        new(StatusCodes.Status404NotFound, mensaje);

    public static ReglaDeNegocioException Conflicto(string mensaje) =>
        new(StatusCodes.Status409Conflict, mensaje);

    /// <summary>Un servicio externo (la IA) no está disponible.</summary>
    public static ReglaDeNegocioException NoDisponible(string mensaje) =>
        new(StatusCodes.Status503ServiceUnavailable, mensaje);
}
