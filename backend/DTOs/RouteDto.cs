using System.ComponentModel.DataAnnotations;
using Vyro.Api.Models;

namespace Vyro.Api.DTOs;

public class SaveRouteDto
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = "My Route";

    [Required]
    [MinLength(2)]
    public List<RouteWaypoint> Waypoints { get; set; } = new();

    [Range(0, 10000)]
    public double DistanceKm { get; set; }
}
