using Filtering.Application.Logs;
using Filtering.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Route("api/logs")]
public sealed class LogsController : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("batch")]
    public async Task<IActionResult> IngestBatch([FromBody] BatchLogRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        await service.IngestLogsAsync(request, ct);
        return Accepted();
    }
}
