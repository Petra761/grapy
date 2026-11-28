using Grapy.Api.Models;

namespace Grapy.Api.Repositories;

public interface ILoteRepository
{
    /// <summary>Ejecuta la operación en una transacción. Si lanza una excepción, se deshace.</summary>
    Task<T> EnTransaccionAsync<T>(Func<Task<T>> operacion, CancellationToken cancellationToken);

    Task<bool> ExisteProductorAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExisteVariedadAsync(Guid id, CancellationToken cancellationToken);
    Task<bool> ExisteDestinoAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>Lee el registro con SELECT ... FOR UPDATE. Solo dentro de una transacción.</summary>
    Task<IaRegistro?> ObtenerRegistroIaBloqueadoAsync(Guid id, CancellationToken cancellationToken);

    void Agregar(Lote lote);
    Task GuardarCambiosAsync(CancellationToken cancellationToken);

    /// <summary>Lotes con productor y variedad, del más reciente al más antiguo.</summary>
    Task<List<Lote>> ListarAsync(CancellationToken cancellationToken);

    /// <summary>Lote con productor, variedad y movimientos con sus destinos.</summary>
    Task<Lote?> ObtenerDetalleAsync(Guid id, CancellationToken cancellationToken);
}
