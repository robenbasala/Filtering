using Filtering.Application.Services;
using Filtering.Application.Policies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/policies")]
public sealed class PoliciesController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetPolicies([FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.GetPoliciesAsync(ct));
    }

    [HttpPost]
    public async Task<IActionResult> CreatePolicy([FromBody] CreatePolicyRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.CreatePolicyAsync(request, ct));
    }
}
