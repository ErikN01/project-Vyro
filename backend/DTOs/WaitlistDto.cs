using System.ComponentModel.DataAnnotations;

namespace Vyro.Api.DTOs;

public class WaitlistDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public string? Name { get; set; }

    public string? Source { get; set; }
}

