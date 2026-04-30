using Filtering.Application.Devices;
using Filtering.Application.Services;
using Filtering.Api.Hubs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace Filtering.Api.Controllers;

[ApiController]
[Route("api/devices")]
public sealed class DevicesController : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] DeviceRegisterRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.RegisterDeviceAsync(request, ct);
        return result.Success ? Ok(result.Data) : BadRequest(new { error = result.Error });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetDevices([FromServices] PhaseOneService service, CancellationToken ct)
    {
        return Ok(await service.GetDevicesAsync(ct));
    }

    [Authorize]
    [HttpPost("{id:guid}/force-sync")]
    public async Task<IActionResult> ForceSync([FromRoute] Guid id, [FromServices] PhaseOneService service, [FromServices] IHubContext<UpdatesHub> hub, CancellationToken ct)
    {
        var result = await service.ForceSyncAsync(id, ct);
        if (!result.Success)
        {
            return NotFound(new { error = result.Error });
        }

        await hub.Clients.Group($"device-{id}").SendAsync("command", new { type = "ForceSync", deviceId = id, requestedAtUtc = DateTime.UtcNow }, ct);
        return Ok(result.Data);
    }

    [Authorize]
    [HttpPost("{id:guid}/assign-policy")]
    public async Task<IActionResult> AssignPolicy([FromRoute] Guid id, [FromBody] AssignPolicyRequest request, [FromServices] PhaseOneService service, [FromServices] IHubContext<UpdatesHub> hub, CancellationToken ct)
    {
        var result = await service.AssignPolicyAsync(id, request, ct);
        if (!result.Success)
        {
            return BadRequest(new { error = result.Error });
        }

        await hub.Clients.Group($"device-{id}").SendAsync("command", new { type = "ForceSync", deviceId = id, requestedAtUtc = DateTime.UtcNow }, ct);
        return Ok(result.Data);
    }

    [AllowAnonymous]
    [HttpGet("{id:guid}/commands")]
    public async Task<IActionResult> GetPendingCommands([FromRoute] Guid id, [FromHeader(Name = "X-Device-Token")] string deviceToken, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.GetPendingCommandsAsync(id, deviceToken, ct);
        return result.Success ? Ok(result.Data) : Unauthorized(new { error = result.Error });
    }

    [AllowAnonymous]
    [HttpPost("{id:guid}/commands/{commandId:guid}/ack")]
    public async Task<IActionResult> AckCommand(
        [FromRoute] Guid id,
        [FromRoute] Guid commandId,
        [FromHeader(Name = "X-Device-Token")] string deviceToken,
        [FromBody] AckDeviceCommandRequest request,
        [FromServices] PhaseOneService service,
        CancellationToken ct)
    {
        var result = await service.AcknowledgeCommandAsync(id, commandId, deviceToken, request, ct);
        return result.Success ? Ok() : Unauthorized(new { error = result.Error });
    }

    [AllowAnonymous]
    [HttpGet("{id:guid}/policy")]
    public async Task<IActionResult> GetPolicy([FromRoute] Guid id, [FromHeader(Name = "X-Device-Token")] string deviceToken, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.GetDevicePolicyAsync(id, deviceToken, ct);
        return result.Success ? Ok(result.Data) : Unauthorized(new { error = result.Error });
    }

    [Authorize]
    [HttpPost("{id:guid}/lock")]
    public async Task<IActionResult> Lock([FromRoute] Guid id, [FromServices] PhaseOneService service, [FromServices] IHubContext<UpdatesHub> hub, CancellationToken ct)
    {
        var result = await service.LockDeviceAsync(id, ct);
        if (!result.Success)
        {
            return NotFound(new { error = result.Error });
        }

        await hub.Clients.Group($"device-{id}").SendAsync("command", new { type = "LockDevice", deviceId = id, requestedAtUtc = DateTime.UtcNow }, ct);
        return Ok(result.Data);
    }
}
