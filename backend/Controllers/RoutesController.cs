using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using System.Text;
using Vyro.Api.DTOs;
using Vyro.Api.Models;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RoutesController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public RoutesController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<SavedRoute> Routes => _database.GetCollection<SavedRoute>("routes");

    private string? CurrentUserId => User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    // GET /api/routes — list all routes for the logged-in user
    [HttpGet]
    public async Task<IActionResult> GetMyRoutes()
    {
        var userId = CurrentUserId;
        if (userId == null) return Unauthorized();

        var routes = await Routes
            .Find(r => r.UserId == userId)
            .SortByDescending(r => r.CreatedAt)
            .ToListAsync();

        return Ok(routes);
    }

    // POST /api/routes — save a new route
    [HttpPost]
    public async Task<IActionResult> SaveRoute([FromBody] SaveRouteDto dto)
    {
        var userId = CurrentUserId;
        if (userId == null) return Unauthorized();

        var route = new SavedRoute
        {
            UserId = userId,
            Name = dto.Name.Trim(),
            Waypoints = dto.Waypoints,
            DistanceKm = Math.Round(dto.DistanceKm, 2),
            CreatedAt = DateTime.UtcNow
        };

        await Routes.InsertOneAsync(route);
        return CreatedAtAction(nameof(GetMyRoutes), new { id = route.Id }, route);
    }

    // DELETE /api/routes/:id — delete a route (only owner)
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRoute(string id)
    {
        var userId = CurrentUserId;
        if (userId == null) return Unauthorized();

        var result = await Routes.DeleteOneAsync(r => r.Id == id && r.UserId == userId);
        if (result.DeletedCount == 0)
            return NotFound(new { message = "Route not found." });

        return Ok(new { message = "Route deleted." });
    }

    // GET /api/routes/:id/export/gpx — download route as GPX file
    [HttpGet("{id}/export/gpx")]
    public async Task<IActionResult> ExportGpx(string id)
    {
        var userId = CurrentUserId;
        if (userId == null) return Unauthorized();

        var route = await Routes.Find(r => r.Id == id && r.UserId == userId).FirstOrDefaultAsync();
        if (route == null)
            return NotFound(new { message = "Route not found." });

        var gpx = BuildGpx(route);
        var bytes = Encoding.UTF8.GetBytes(gpx);
        var filename = $"{SanitizeFilename(route.Name)}.gpx";

        return File(bytes, "application/gpx+xml", filename);
    }

    private static string BuildGpx(SavedRoute route)
    {
        var sb = new StringBuilder();
        sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
        sb.AppendLine("<gpx version=\"1.1\" creator=\"Vyro\" xmlns=\"http://www.topografix.com/GPX/1/1\">");
        sb.AppendLine($"  <metadata><name>{System.Security.SecurityElement.Escape(route.Name)}</name></metadata>");
        sb.AppendLine("  <trk>");
        sb.AppendLine($"    <name>{System.Security.SecurityElement.Escape(route.Name)}</name>");
        sb.AppendLine("    <trkseg>");

        foreach (var wp in route.Waypoints)
        {
            sb.AppendLine($"      <trkpt lat=\"{wp.Lat.ToString("F6", System.Globalization.CultureInfo.InvariantCulture)}\" " +
                          $"lon=\"{wp.Lng.ToString("F6", System.Globalization.CultureInfo.InvariantCulture)}\"/>");
        }

        sb.AppendLine("    </trkseg>");
        sb.AppendLine("  </trk>");
        sb.AppendLine("</gpx>");
        return sb.ToString();
    }

    private static string SanitizeFilename(string name)
    {
        var invalid = Path.GetInvalidFileNameChars();
        return string.Concat(name.Select(c => invalid.Contains(c) ? '_' : c)).Trim();
    }
}
