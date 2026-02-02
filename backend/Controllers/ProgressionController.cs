using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Models;
using Vyro.Api.DTOs;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProgressionController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public ProgressionController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<ProgressionPlan> ProgressionPlans => _database.GetCollection<ProgressionPlan>("progressionplans");
    private IMongoCollection<User> Users => _database.GetCollection<User>("users");
    private IMongoCollection<UserProgress> UserProgress => _database.GetCollection<UserProgress>("userprogresses");

    // Get all active progression plans
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var plans = await ProgressionPlans.Find(p => p.IsActive).ToListAsync();
            return Ok(plans);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get single plan by id
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        try
        {
            var plan = await ProgressionPlans.Find(p => p.Id == id).FirstOrDefaultAsync();
            if (plan == null)
            {
                return NotFound(new { message = "Progression plan not found" });
            }
            return Ok(plan);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Start a progression plan
    [HttpPost("{id}/join")]
    [Authorize]
    public async Task<IActionResult> JoinPlan(string id)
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

            if (!string.IsNullOrEmpty(user.ActiveProgressionPlan))
            {
                return BadRequest(new { message = "You already have an active progression plan" });
            }

            if (!string.IsNullOrEmpty(user.ActiveChallenge))
            {
                return BadRequest(new { message = "You have an active challenge. Complete it first or choose progression plan instead." });
            }

            var plan = await ProgressionPlans.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();
            if (plan == null)
            {
                return NotFound(new { message = "Progression plan not found or inactive" });
            }

            // Set user's active plan
            user.ActiveProgressionPlan = plan.Id;
            await Users.ReplaceOneAsync(u => u.Id == userId, user);

            return Ok(new { message = "Progression plan started successfully", plan });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Submit progress for progression plan
    [HttpPost("{id}/progress")]
    [Authorize]
    public async Task<IActionResult> SubmitProgress(string id, [FromBody] SubmitProgressDto progressDto)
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

            if (user.ActiveProgressionPlan != id)
            {
                return BadRequest(new { message = "You are not participating in this progression plan" });
            }

            var plan = await ProgressionPlans.Find(p => p.Id == id).FirstOrDefaultAsync();
            if (plan == null)
            {
                return NotFound(new { message = "Progression plan not found" });
            }

            // Exercise type must match the plan
            if (!string.Equals(progressDto.ExerciseType, plan.ExerciseType, StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = $"Progress must be for the same exercise type as the plan ({plan.ExerciseType})." });
            }

            // Create progress entry
            var progress = new UserProgress
            {
                UserId = userId,
                ProgressionPlanId = id,
                ExerciseType = progressDto.ExerciseType,
                Distance = progressDto.Distance,
                Duration = progressDto.Duration,
                Reps = progressDto.Reps,
                Notes = progressDto.Notes,
                Date = DateTime.UtcNow,
                Status = "in-progress"
            };

            await UserProgress.InsertOneAsync(progress);

            // Check which milestones are completed
            // TODO: Should track which week user is on, this is simplified
            var completedMilestones = new List<Milestone>();
            foreach (var milestone in plan.Milestones)
            {
                bool milestoneCompleted = false;
                if (milestone.Target.Distance.HasValue && progressDto.Distance.HasValue)
                {
                    milestoneCompleted = progressDto.Distance >= milestone.Target.Distance;
                }
                else if (milestone.Target.Duration.HasValue && progressDto.Duration.HasValue)
                {
                    milestoneCompleted = progressDto.Duration >= milestone.Target.Duration;
                }
                else if (milestone.Target.Reps.HasValue && progressDto.Reps.HasValue)
                {
                    milestoneCompleted = progressDto.Reps >= milestone.Target.Reps;
                }

                if (milestoneCompleted)
                {
                    completedMilestones.Add(milestone);
                }
            }

            if (completedMilestones.Count > 0)
            {
                foreach (var milestone in completedMilestones)
                {
                    if (milestone.Reward.Type == "points" && milestone.Reward.Value is int points)
                    {
                        user.Points += points;
                        user.Xp += points;
                    }
                    else
                    {
                        user.Xp += 100;
                    }
                }

                await Users.ReplaceOneAsync(u => u.Id == userId, user);

                return Ok(new { 
                    message = "Milestone(s) completed!", 
                    completedMilestones = completedMilestones.Select(m => new { week = m.Week, reward = m.Reward })
                });
            }

            return Ok(new { message = "Progress recorded" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get progress history for a plan
    [HttpGet("{id}/progress")]
    [Authorize]
    public async Task<IActionResult> GetProgress(string id)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var progressEntries = await UserProgress
                .Find(p => p.UserId == userId && p.ProgressionPlanId == id)
                .SortByDescending(p => p.Date)
                .ToListAsync();

            return Ok(progressEntries);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}

