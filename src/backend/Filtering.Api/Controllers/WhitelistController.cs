using Filtering.Application.Services;
using Filtering.Application.Whitelist;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/whitelist")]
public sealed class WhitelistController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.GetWhitelistRulesAsync(ct));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWhitelistRuleRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var created = await service.CreateWhitelistRuleAsync(request, ct);
        return Ok(created);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update([FromRoute] Guid id, [FromBody] UpdateWhitelistRuleRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.UpdateWhitelistRuleAsync(id, request, ct);
        return result.Success ? Ok(result.Data) : NotFound(new { error = result.Error });
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete([FromRoute] Guid id, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var deleted = await service.DeleteWhitelistRuleAsync(id, ct);
        return deleted ? NoContent() : NotFound();
    }
}
