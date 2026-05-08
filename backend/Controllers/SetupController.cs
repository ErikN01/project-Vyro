using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using Vyro.Api.Models;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SetupController : ControllerBase
{
    private readonly IMongoDatabase _database;
    private readonly IWebHostEnvironment _environment;

    public SetupController(IMongoDatabase database, IWebHostEnvironment environment)
    {
        _database = database;
        _environment = environment;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");

    // Endpoint to make a user admin by email (for initial setup)
    // WARNING: This should be removed or secured in production!
    [HttpPost("make-admin")]
    public async Task<IActionResult> MakeAdmin([FromBody] MakeAdminDto dto)
    {
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        try
        {
            var user = await Users.Find(u => u.Email == dto.Email.ToLower()).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.Role = "admin";
            await Users.ReplaceOneAsync(u => u.Id == user.Id, user);

            return Ok(new { message = $"User {user.Email} is now an admin", user });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}

public class MakeAdminDto
{
    public string Email { get; set; } = string.Empty;
}
