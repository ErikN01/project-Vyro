using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Vyro.Api.Models;

[BsonIgnoreExtraElements] // Ignore unknown fields from MongoDB (like _v)
public class Waitlist
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("email")]
    public string Email { get; set; } = string.Empty;

    [BsonElement("name")]
    public string? Name { get; set; }

    [BsonElement("source")]
    public string? Source { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

