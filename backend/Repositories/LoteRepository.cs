using Grapy.Api.Data;
using Grapy.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Grapy.Api.Repositories;

public class LoteRepository(GrapyDbContext db) : ILoteRepository
{
    public async Task<T> EnTransaccionAsync<T>(
        Func<Task<T>> operacion,
        CancellationToken cancellationToken
    )
    {
        await using var transaccion = await db.Database.BeginTransactionAsync(cancellationToken);
        var resultado = await operacion();
        await transaccion.CommitAsync(cancellationToken);
        return resultado;
    }

    public Task<bool> ExisteProductorAsync(Guid id, CancellationToken cancellationToken) =>
        db.Productores.AnyAsync(p => p.Id == id, cancellationToken);

    public Task<bool> ExisteVariedadAsync(Guid id, CancellationToken cancellationToken) =>
        db.Variedades.AnyAsync(v => v.Id == id, cancellationToken);

    public Task<bool> ExisteDestinoAsync(Guid id, CancellationToken cancellationToken) =>
        db.Destinos.AnyAsync(d => d.Id == id, cancellationToken);

    public Task<IaRegistro?> ObtenerRegistroIaBloqueadoAsync(
        Guid id,
        CancellationToken cancellationToken
    ) =>
        db
            .IaRegistros.FromSql($"SELECT * FROM ia_registros WHERE id = {id} FOR UPDATE")
            .FirstOrDefaultAsync(cancellationToken);

    public void Agregar(Lote lote) => db.Lotes.Add(lote);

    public Task GuardarCambiosAsync(CancellationToken cancellationToken) =>
        db.SaveChangesAsync(cancellationToken);

    public Task<List<Lote>> ListarAsync(CancellationToken cancellationToken) =>
        db
            .Lotes.AsNoTracking()
            .Include(l => l.Productor)
            .Include(l => l.Variedad)
            .OrderByDescending(l => l.FechaRecepcion)
            .ThenByDescending(l => l.Codigo)
            .ToListAsync(cancellationToken);

    public Task<Lote?> ObtenerDetalleAsync(Guid id, CancellationToken cancellationToken) =>
        db
            .Lotes.AsNoTracking()
            .Include(l => l.Productor)
            .Include(l => l.Variedad)
            .Include(l => l.Movimientos)
                .ThenInclude(m => m.Origen)
            .Include(l => l.Movimientos)
                .ThenInclude(m => m.Destino)
            .FirstOrDefaultAsync(l => l.Id == id, cancellationToken);
}
