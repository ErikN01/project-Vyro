namespace Vyro.Api.Services;

public interface IEmailService
{
    Task SendWelcomeEmailAsync(string email, string? name);
    Task SendPasswordResetEmailAsync(string email, string resetLink);
}
