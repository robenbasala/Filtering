using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Filtering.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/blacklist")]
public sealed class BlacklistController : ControllerBase
{
    [HttpGet]
    public IActionResult Placeholder()
    {
        return Ok(new { message = "Blacklist CRUD follows same contract as whitelist and is planned next iteration." });
    }
}
