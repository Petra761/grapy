using Grapy.Api.Dtos;
using Grapy.Api.Models;
using Grapy.Api.Repositories;

namespace Grapy.Api.Services;

public class CatalogoService(ICatalogoRepository repositorio) : ICatalogoService
{
    public async Task<CatalogosDto> ObtenerAsync(CancellationToken cancellationToken)
    {
        // Consultas en serie: un DbContext no admite operaciones simultáneas.
        var productores = await repositorio.ListarProductoresAsync(cancellationToken);
        var variedades = await repositorio.ListarVariedadesAsync(cancellationToken);
        var destinos = await repositorio.ListarDestinosAsync(cancellationToken);

        return new CatalogosDto(
            productores.Select(p => new ElementoCatalogoDto(p.Id, p.Nombre)).ToList(),
            variedades.Select(v => new ElementoCatalogoDto(v.Id, v.Nombre)).ToList(),
            destinos.Select(d => new ElementoCatalogoDto(d.Id, d.Nombre)).ToList(),
            Zonas.Todas
        );
    }
}
