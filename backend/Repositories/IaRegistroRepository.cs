using Grapy.Api.Data;
using Grapy.Api.Models;

namespace Grapy.Api.Repositories;

public class IaRegistroRepository(GrapyDbContext db) : IIaRegistroRepository
{
    public async Task AgregarAsync(IaRegistro registro, CancellationToken cancellationToken)
    {
        db.IaRegistros.Add(registro);
        await db.SaveChangesAsync(cancellationToken);
    }
}
