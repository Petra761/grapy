using Grapy.Api.Dtos.IA;

namespace Grapy.Api.Services;

public interface IInterpretacionIaService
{
    Task<InterpretarResponse> InterpretarAsync(
        InterpretarRequest request,
        CancellationToken cancellationToken = default
    );
}
