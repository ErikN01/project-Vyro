using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using Vyro.Api.Models;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SetupController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public SetupController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");

    // Endpoint to make a user admin by email (for initial setup)
    // WARNING: This should be removed or secured in production!
    [HttpPost("make-admin")]
    public async Task<IActionResult> MakeAdmin([FromBody] MakeAdminDto dto)
    {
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
