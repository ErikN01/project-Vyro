using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

[BsonIgnoreExtraElements] // Ignore unknown fields from MongoDB (like _v)
public class User
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("password")]
    public string Password { get; set; } = string.Empty;

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("points")]
    public int Points { get; set; } = 0;

    [BsonElement("xp")]
    public int Xp { get; set; } = 0;

    [BsonElement("activeChallenge")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? ActiveChallenge { get; set; }

    [BsonElement("activeProgressionPlan")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? ActiveProgressionPlan { get; set; }

    [BsonElement("completedChallenges")]
    public List<string> CompletedChallenges { get; set; } = new();

    [BsonElement("role")]
    public string Role { get; set; } = "user"; // user, admin

    [BsonElement("isBanned")]
    public bool IsBanned { get; set; } = false;

    [BsonElement("isSuspended")]
    public bool IsSuspended { get; set; } = false;

    [BsonElement("suspendedUntil")]
    public DateTime? SuspendedUntil { get; set; }

    [BsonElement("banReason")]
    public string? BanReason { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

