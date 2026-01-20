using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

public class UserProgress
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("user")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string UserId { get; set; } = string.Empty;

    [BsonElement("challenge")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? ChallengeId { get; set; }

    [BsonElement("progressionPlan")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? ProgressionPlanId { get; set; }

    [BsonElement("exerciseType")]
    public string ExerciseType { get; set; } = string.Empty;

    [BsonElement("distance")]
    public double? Distance { get; set; }

    [BsonElement("duration")]
    public int? Duration { get; set; }

    [BsonElement("reps")]
    public int? Reps { get; set; }

    [BsonElement("date")]
    public DateTime Date { get; set; } = DateTime.UtcNow;

    [BsonElement("status")]
    public string Status { get; set; } = "in-progress"; // in-progress, completed, failed

    [BsonElement("notes")]
    public string? Notes { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

