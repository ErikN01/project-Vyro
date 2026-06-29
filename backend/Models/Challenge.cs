using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

public class Challenge
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;

    [BsonElement("exerciseType")]
    public string ExerciseType { get; set; } = string.Empty;

    [BsonElement("targetDistance")]
    public double? TargetDistance { get; set; }

    [BsonElement("targetDuration")]
    public int? TargetDuration { get; set; }

    [BsonElement("targetReps")]
    public int? TargetReps { get; set; }

    [BsonElement("reward")]
    public Reward Reward { get; set; } = new();

    [BsonElement("xpReward")]
    public int XpReward { get; set; } = 100;

    [BsonElement("difficulty")]
    public string Difficulty { get; set; } = "medium";

    [BsonElement("isActive")]
    public bool IsActive { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Reward
{
    [BsonElement("type")]
    public string Type { get; set; } = string.Empty; // giftcard, points, badge

    [BsonElement("value")]
    public int Value { get; set; } = 0;

    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;
}

