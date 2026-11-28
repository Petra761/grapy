namespace Grapy.Api.Dtos;

public record CatalogosDto(
    IReadOnlyList<ElementoCatalogoDto> Productores,
    IReadOnlyList<ElementoCatalogoDto> Variedades,
    IReadOnlyList<ElementoCatalogoDto> Destinos,
    IReadOnlyList<string> Zonas
);
