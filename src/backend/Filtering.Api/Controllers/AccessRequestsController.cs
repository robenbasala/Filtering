using Filtering.Application.AccessRequests;
using Filtering.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Route("api/access-requests")]
public sealed class AccessRequestsController : ControllerBase
{
    [AllowAnonymous]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAccessRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.CreateAccessRequestAsync(request, ct));
    }

    [Authorize]
    [HttpPost("{id:guid}/approve")]
    public async Task<IActionResult> Approve([FromRoute] Guid id, [FromBody] ApproveAccessRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.ApproveAccessRequestAsync(id, request, ct);
        return result.Success ? Ok(result.Data) : NotFound(new { error = result.Error });
    }
}
