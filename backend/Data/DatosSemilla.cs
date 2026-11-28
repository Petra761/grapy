using Grapy.Api.Models;

namespace Grapy.Api.Data;

/// <summary>
/// Datos de ejemplo, no reales. Los ids son fijos (ver docs/arquitectura/base-de-datos.md).
/// </summary>
public static class DatosSemilla
{
    public static readonly Productor[] Productores =
    [
        new() { Id = Guid.Parse("11111111-1111-4111-8111-000000000001"), Nombre = "Mario Vargas" },
        new() { Id = Guid.Parse("11111111-1111-4111-8111-000000000002"), Nombre = "Elena Tapia" },
        new()
        {
            Id = Guid.Parse("11111111-1111-4111-8111-000000000003"),
            Nombre = "Carlos Aramayo",
        },
        new() { Id = Guid.Parse("11111111-1111-4111-8111-000000000004"), Nombre = "Rosa Colque" },
        new() { Id = Guid.Parse("11111111-1111-4111-8111-000000000005"), Nombre = "Juan Rueda" },
    ];

    public static readonly Variedad[] Variedades =
    [
        new() { Id = Guid.Parse("22222222-2222-4222-8222-000000000001"), Nombre = "Tannat" },
        new()
        {
            Id = Guid.Parse("22222222-2222-4222-8222-000000000002"),
            Nombre = "Cabernet Sauvignon",
        },
        new() { Id = Guid.Parse("22222222-2222-4222-8222-000000000003"), Nombre = "Malbec" },
        new() { Id = Guid.Parse("22222222-2222-4222-8222-000000000004"), Nombre = "Merlot" },
        new() { Id = Guid.Parse("22222222-2222-4222-8222-000000000005"), Nombre = "Syrah" },
        new()
        {
            Id = Guid.Parse("22222222-2222-4222-8222-000000000006"),
            Nombre = "Moscatel de Alejandría",
        },
        new() { Id = Guid.Parse("22222222-2222-4222-8222-000000000007"), Nombre = "Chardonnay" },
        new()
        {
            Id = Guid.Parse("22222222-2222-4222-8222-000000000008"),
            Nombre = "Sauvignon Blanc",
        },
    ];

    public static readonly Destino[] Destinos =
    [
        new()
        {
            Id = Guid.Parse("33333333-3333-4333-8333-000000000001"),
            Nombre = "Tanque 1",
            Tipo = "tanque",
        },
        new()
        {
            Id = Guid.Parse("33333333-3333-4333-8333-000000000002"),
            Nombre = "Tanque 2",
            Tipo = "tanque",
        },
        new()
        {
            Id = Guid.Parse("33333333-3333-4333-8333-000000000003"),
            Nombre = "Tanque 3",
            Tipo = "tanque",
        },
        new()
        {
            Id = Guid.Parse("33333333-3333-4333-8333-000000000004"),
            Nombre = "Prensa 1",
            Tipo = "prensa",
        },
        new()
        {
            Id = Guid.Parse("33333333-3333-4333-8333-000000000005"),
            Nombre = "Barrica 1",
            Tipo = "barrica",
        },
    ];
}
