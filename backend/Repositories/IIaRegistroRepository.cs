using Grapy.Api.Models;

namespace Grapy.Api.Repositories;

public interface IIaRegistroRepository
{
    /// <summary>Guarda un intento de interpretación con IA.</summary>
    Task AgregarAsync(IaRegistro registro, CancellationToken cancellationToken);
}
