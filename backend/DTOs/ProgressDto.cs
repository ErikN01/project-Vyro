using System.ComponentModel.DataAnnotations;

namespace Vyro.Api.DTOs;

public class SubmitProgressDto
{
    [Required]
    public string ExerciseType { get; set; } = string.Empty;

    public double? Distance { get; set; }

    public int? Duration { get; set; }

    public int? Reps { get; set; }

    public string? Notes { get; set; }
}

