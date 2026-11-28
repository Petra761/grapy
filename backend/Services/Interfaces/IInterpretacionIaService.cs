
using Grapy.Api.Dtos.IA;

namespace Grapy.Api.Services.Interfaces;

public interface IInterpretacionIaService
{
    Task<InterpretarResponse> InterpretarAsync(
        InterpretarRequest request,
        CancellationToken cancellationToken = default
    );
}
