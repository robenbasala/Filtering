using Filtering.Application.Auth;
using Filtering.Application.Services;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request, [FromServices] PhaseOneService service, CancellationToken ct)
    {
        var result = await service.LoginAsync(request, ct);
        return result.Success ? Ok(result.Data) : Unauthorized(new { error = result.Error });
    }

    [HttpPost("refresh")]
    public IActionResult Refresh()
    {
        return Ok(new { message = "Use refresh token flow in Phase 1.1 with persisted refresh tokens." });
    }
}
