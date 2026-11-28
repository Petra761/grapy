using Grapy.Api.Dtos;

namespace Grapy.Api.Services;

public interface ICatalogoService
{
    Task<CatalogosDto> ObtenerAsync(CancellationToken cancellationToken);
}
