using System.ComponentModel.DataAnnotations;

namespace Vyro.Api.DTOs;

public class ForgotPasswordDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
}
