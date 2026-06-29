using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

public class RouteWaypoint
{
    [BsonElement("lat")]
    public double Lat { get; set; }

    [BsonElement("lng")]
    public double Lng { get; set; }
}

public class SavedRoute
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("userId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string UserId { get; set; } = string.Empty;

    [BsonElement("name")]
    public string Name { get; set; } = "My Route";

    [BsonElement("waypoints")]
    public List<RouteWaypoint> Waypoints { get; set; } = new();

    [BsonElement("distanceKm")]
    public double DistanceKm { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
