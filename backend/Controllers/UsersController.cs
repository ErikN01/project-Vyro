using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Helpers;
using Vyro.Api.Models;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public UsersController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");
    private IMongoCollection<Challenge> Challenges => _database.GetCollection<Challenge>("challenges");
    private IMongoCollection<ProgressionPlan> ProgressionPlans => _database.GetCollection<ProgressionPlan>("progressionplans");

    // Get current logged in user
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser()
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var user = await Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            // Get full challenge details if user has one
            Challenge? activeChallenge = null;
            if (!string.IsNullOrEmpty(user.ActiveChallenge))
            {
                activeChallenge = await Challenges.Find(c => c.Id == user.ActiveChallenge).FirstOrDefaultAsync();
            }

            // Get full plan details if user has one
            ProgressionPlan? activeProgressionPlan = null;
            if (!string.IsNullOrEmpty(user.ActiveProgressionPlan))
            {
                activeProgressionPlan = await ProgressionPlans.Find(p => p.Id == user.ActiveProgressionPlan).FirstOrDefaultAsync();
            }

            var level = LevelHelper.GetLevelFromXp(user.Xp);
            var emblem = LevelHelper.GetEmblemForLevel(level);

            return Ok(new
            {
                id = user.Id,
                email = user.Email,
                name = user.Name,
                points = user.Points,
                xp = user.Xp,
                level,
                emblem,
                role = user.Role,
                activeChallenge = activeChallenge,
                activeProgressionPlan = activeProgressionPlan,
                completedChallenges = user.CompletedChallenges
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}

