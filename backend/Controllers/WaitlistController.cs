using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MongoDB.Driver;
using Vyro.Api.DTOs;
using Vyro.Api.Helpers;
using Vyro.Api.Models;
using Vyro.Api.Services;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WaitlistController : ControllerBase
{
    private readonly IMongoDatabase _database;
    private readonly IEmailService _emailService;
    private readonly ILogger<WaitlistController> _logger;

    public WaitlistController(IMongoDatabase database, IEmailService emailService, ILogger<WaitlistController> logger)
    {
        _database = database;
        _emailService = emailService;
        _logger = logger;
    }

    private IMongoCollection<Waitlist> Waitlist => _database.GetCollection<Waitlist>("waitlists");

    [HttpPost]
    [EnableRateLimiting("public-write")]
    public async Task<IActionResult> AddToWaitlist([FromBody] WaitlistDto waitlistDto)
    {
        try
        {
            // Check if email already exists
            var existing = await Waitlist.Find(w => w.Email == waitlistDto.Email.ToLower()).FirstOrDefaultAsync();
            if (existing != null)
            {
                return Ok(new { message = "Email already on waitlist", alreadyExists = true });
            }

            var waitlistEntry = new Waitlist
            {
                Email = waitlistDto.Email.ToLower(),
                Name = waitlistDto.Name,
                Source = waitlistDto.Source,
                CreatedAt = DateTime.UtcNow
            };

            await Waitlist.InsertOneAsync(waitlistEntry);

            // Try to send welcome email, but don't fail the request if email sending breaks
            try
            {
                await _emailService.SendWelcomeEmailAsync(waitlistEntry.Email, waitlistEntry.Name);
            }
            catch (Exception ex)
            {
                // Log error but don't fail the request - user is still added to the waitlist
                _logger.LogError(ex, $"Failed to send welcome email to {waitlistEntry.Email}: {ex.Message}");
            }

            return CreatedAtAction(nameof(AddToWaitlist), new { message = "Successfully added to waitlist!", alreadyExists = false });
        }
        catch (MongoWriteException ex) when (ex.WriteError.Code == 11000)
        {
            return Ok(new { message = "Email already on waitlist", alreadyExists = true });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpGet]
    [AdminOnly]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var entries = await Waitlist.Find(_ => true).SortByDescending(w => w.CreatedAt).ToListAsync();
            return Ok(new { count = entries.Count, entries });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    [HttpGet("stats")]
    [AdminOnly]
    public async Task<IActionResult> GetStats()
    {
        try
        {
            var total = await Waitlist.CountDocumentsAsync(_ => true);

            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
            var recent = await Waitlist.CountDocumentsAsync(w => w.CreatedAt >= thirtyDaysAgo);

            var bySource = await Waitlist.Aggregate()
                .Group(w => w.Source, g => new { Source = g.Key, Count = g.Count() })
                .SortByDescending(x => x.Count)
                .ToListAsync();

            return Ok(new
            {
                total,
                recent,
                bySource = bySource.Select(x => new { _id = x.Source, count = x.Count })
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Delete a single waitlist entry by id
    [HttpDelete("{id}")]
    [AdminOnly]
    public async Task<IActionResult> Delete(string id)
    {
        try
        {
            var result = await Waitlist.DeleteOneAsync(w => w.Id == id);
            if (result.DeletedCount == 0)
            {
                return NotFound(new { message = "Waitlist entry not found" });
            }

            return Ok(new { message = "Waitlist entry deleted" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}

