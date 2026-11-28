using Grapy.Api.Dtos;

namespace Grapy.Api.Services;

public interface ILoteService
{
    Task<LoteDetalleDto> CrearAsync(CrearLoteDto datos, CancellationToken cancellationToken);
    Task<LoteDetalleDto> RegistrarMovimientoAsync(
        Guid loteId,
        CrearMovimientoDto datos,
        CancellationToken cancellationToken
    );
    Task<IReadOnlyList<LoteResumenDto>> ListarAsync(CancellationToken cancellationToken);
    Task<LoteDetalleDto> ObtenerAsync(Guid id, CancellationToken cancellationToken);
    Task<LotePublicoDto> ObtenerPublicoAsync(Guid id, CancellationToken cancellationToken);
}
