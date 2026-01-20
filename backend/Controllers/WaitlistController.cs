using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using Vyro.Api.DTOs;
using Vyro.Api.Models;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class WaitlistController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public WaitlistController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<Waitlist> Waitlist => _database.GetCollection<Waitlist>("waitlists");

    [HttpPost]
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
}

