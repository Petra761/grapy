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

    public async Task<bool> BloquearLoteAsync(Guid id, CancellationToken cancellationToken)
    {
        // ToList para que el FOR UPDATE se ejecute tal cual, sin envolverlo en otra consulta.
        var lotes = await db
            .Lotes.FromSql($"SELECT * FROM lotes WHERE id = {id} FOR UPDATE")
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        return lotes.Count > 0;
    }

    public async Task<decimal> SaldoEnDestinoAsync(
        Guid loteId,
        Guid destinoId,
        CancellationToken cancellationToken
    )
    {
        var entradas = await db
            .Movimientos.Where(m => m.LoteId == loteId && m.DestinoId == destinoId)
            .SumAsync(m => m.Kg, cancellationToken);
        var salidas = await db
            .Movimientos.Where(m => m.LoteId == loteId && m.OrigenId == destinoId)
            .SumAsync(m => m.Kg, cancellationToken);
        return entradas - salidas;
    }

    public void Agregar(Lote lote) => db.Lotes.Add(lote);

    public void Agregar(Movimiento movimiento) => db.Movimientos.Add(movimiento);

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
