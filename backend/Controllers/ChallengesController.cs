using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Models;
using Vyro.Api.DTOs;
using Vyro.Api.Services;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ChallengesController : ControllerBase
{
    private readonly IMongoDatabase _database;
    private readonly IEmailService _emailService;

    public ChallengesController(IMongoDatabase database, IEmailService emailService)
    {
        _database = database;
        _emailService = emailService;
    }

    private IMongoCollection<Challenge> Challenges => _database.GetCollection<Challenge>("challenges");
    private IMongoCollection<User> Users => _database.GetCollection<User>("users");
    private IMongoCollection<UserProgress> UserProgress => _database.GetCollection<UserProgress>("userprogresses");

    // Get all active challenges
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var challenges = await Challenges.Find(c => c.IsActive).ToListAsync();
            return Ok(challenges);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get single challenge by id
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        try
        {
            var challenge = await Challenges.Find(c => c.Id == id).FirstOrDefaultAsync();
            if (challenge == null)
            {
                return NotFound(new { message = "Challenge not found" });
            }
            return Ok(challenge);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Join a challenge (requires auth)
    [HttpPost("{id}/join")]
    [Authorize]
    public async Task<IActionResult> JoinChallenge(string id)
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

            if (!string.IsNullOrEmpty(user.ActiveChallenge))
            {
                return BadRequest(new { message = "You already have an active challenge" });
            }

            if (!string.IsNullOrEmpty(user.ActiveProgressionPlan))
            {
                return BadRequest(new { message = "You have an active progression plan. Complete it first or choose challenges instead." });
            }

            var challenge = await Challenges.Find(c => c.Id == id && c.IsActive).FirstOrDefaultAsync();
            if (challenge == null)
            {
                return NotFound(new { message = "Challenge not found or inactive" });
            }

            // Set user's active challenge
            user.ActiveChallenge = challenge.Id;
            await Users.ReplaceOneAsync(u => u.Id == userId, user);

            return Ok(new { message = "Challenge joined successfully", challenge });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Submit progress for a challenge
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

            if (user.ActiveChallenge != id)
            {
                return BadRequest(new { message = "You are not participating in this challenge" });
            }

            var challenge = await Challenges.Find(c => c.Id == id).FirstOrDefaultAsync();
            if (challenge == null)
            {
                return NotFound(new { message = "Challenge not found" });
            }

            // Exercise type must match the challenge (e.g. running challenge = running progress)
            if (!string.Equals(progressDto.ExerciseType, challenge.ExerciseType, StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = $"Progress must be for the same exercise type as the challenge ({challenge.ExerciseType})." });
            }

            // Create progress entry
            var progress = new UserProgress
            {
                UserId = userId,
                ChallengeId = id,
                ExerciseType = progressDto.ExerciseType,
                Distance = progressDto.Distance,
                Duration = progressDto.Duration,
                Reps = progressDto.Reps,
                Notes = progressDto.Notes,
                Date = DateTime.UtcNow,
                Status = "in-progress"
            };

            await UserProgress.InsertOneAsync(progress);

            // Check if challenge target is met
            bool isCompleted = false;
            if (challenge.TargetDistance.HasValue && progressDto.Distance.HasValue)
            {
                isCompleted = progressDto.Distance >= challenge.TargetDistance;
            }
            else if (challenge.TargetDuration.HasValue && progressDto.Duration.HasValue)
            {
                isCompleted = progressDto.Duration >= challenge.TargetDuration;
            }
            else if (challenge.TargetReps.HasValue && progressDto.Reps.HasValue)
            {
                isCompleted = progressDto.Reps >= challenge.TargetReps;
            }

            if (isCompleted)
            {
                // Mark as completed
                progress.Status = "completed";
                await UserProgress.ReplaceOneAsync(p => p.Id == progress.Id, progress);

                // Update user - remove active challenge and add to completed
                user.ActiveChallenge = null;
                if (!user.CompletedChallenges.Contains(id))
                {
                    user.CompletedChallenges.Add(id);
                }

                // Give points if reward type is points
                if (challenge.Reward.Type == "points" && challenge.Reward.Value is int points)
                {
                    user.Points += points;
                }

                // XP for level/emblem (same as points or 100 per completion)
                var xpGain = challenge.Reward.Type == "points" && challenge.Reward.Value is int xpVal
                    ? xpVal
                    : 100;
                user.Xp += xpGain;

                await Users.ReplaceOneAsync(u => u.Id == userId, user);

                // Email notifications removed - only welcome email is sent

                return Ok(new { message = "Challenge completed!", completed = true, reward = challenge.Reward });
            }

            return Ok(new { message = "Progress recorded", completed = false });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get progress history for a challenge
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
                .Find(p => p.UserId == userId && p.ChallengeId == id)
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

