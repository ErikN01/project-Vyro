using Microsoft.AspNetCore.Mvc;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    [HttpHead]
    public IActionResult Get()
    {
        return Ok(new { status = "OK", message = "Vyro API is running" });
    }
}

