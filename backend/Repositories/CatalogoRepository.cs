using Grapy.Api.Data;
using Grapy.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Grapy.Api.Repositories;

public class CatalogoRepository(GrapyDbContext db) : ICatalogoRepository
{
    public Task<List<Productor>> ListarProductoresAsync(CancellationToken cancellationToken) =>
        db.Productores.AsNoTracking().OrderBy(p => p.Nombre).ToListAsync(cancellationToken);

    public Task<List<Variedad>> ListarVariedadesAsync(CancellationToken cancellationToken) =>
        db.Variedades.AsNoTracking().OrderBy(v => v.Nombre).ToListAsync(cancellationToken);

    public Task<List<Destino>> ListarDestinosAsync(CancellationToken cancellationToken) =>
        db.Destinos.AsNoTracking().OrderBy(d => d.Nombre).ToListAsync(cancellationToken);
}
