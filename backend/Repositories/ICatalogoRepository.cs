using Grapy.Api.Models;

namespace Grapy.Api.Repositories;

public interface ICatalogoRepository
{
    Task<List<Productor>> ListarProductoresAsync(CancellationToken cancellationToken);
    Task<List<Variedad>> ListarVariedadesAsync(CancellationToken cancellationToken);
    Task<List<Destino>> ListarDestinosAsync(CancellationToken cancellationToken);
}
