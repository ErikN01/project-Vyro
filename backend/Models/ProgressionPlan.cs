using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

public class ProgressionPlan
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;

    [BsonElement("exerciseType")]
    public string ExerciseType { get; set; } = string.Empty;

    [BsonElement("duration")]
    public int Duration { get; set; } // in weeks

    [BsonElement("milestones")]
    public List<Milestone> Milestones { get; set; } = new();

    [BsonElement("isActive")]
    public bool IsActive { get; set; } = true;

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Milestone
{
    [BsonElement("week")]
    public int Week { get; set; }

    [BsonElement("target")]
    public Target Target { get; set; } = new();

    [BsonElement("reward")]
    public Reward Reward { get; set; } = new();
}

public class Target
{
    [BsonElement("distance")]
    public double? Distance { get; set; }

    [BsonElement("duration")]
    public int? Duration { get; set; }

    [BsonElement("reps")]
    public int? Reps { get; set; }
}

