using Filtering.Application.ImageFiltering;
using Filtering.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/image-filter-settings")]
public sealed class ImageFilterSettingsController : ControllerBase
{
    [HttpPut("organization")]
    public async Task<IActionResult> UpsertOrganization([FromBody] UpsertImageFilterSettingRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.UpsertOrganizationImageFilterSettingAsync(request, ct));
    }

    [HttpPut("policy/{policyId:guid}")]
    public async Task<IActionResult> UpsertPolicy([FromRoute] Guid policyId, [FromBody] UpsertImageFilterSettingRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.UpsertPolicyImageFilterSettingAsync(policyId, request, ct);
        return result.Success ? Ok(result.Data) : NotFound(new { error = result.Error });
    }

    [HttpPut("device/{deviceId:guid}")]
    public async Task<IActionResult> UpsertDevice([FromRoute] Guid deviceId, [FromBody] UpsertImageFilterSettingRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.UpsertDeviceImageFilterSettingAsync(deviceId, request, ct);
        return result.Success ? Ok(result.Data) : NotFound(new { error = result.Error });
    }

    [AllowAnonymous]
    [HttpGet("effective/{deviceId:guid}")]
    public async Task<IActionResult> GetEffectiveForDevice([FromRoute] Guid deviceId, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.GetEffectiveImageFilterSettingAsync(deviceId, ct);
        return result.Success ? Ok(result.Data) : NotFound(new { error = result.Error });
    }
}
