namespace Vyro.Api.Services;

public interface IEmailService
{
    Task SendWelcomeEmailAsync(string email, string name);
    Task SendChallengeCompletedEmailAsync(string email, string name, string challengeTitle, string rewardDescription);
    Task SendProductRedeemedEmailAsync(string email, string name, string productName, int pointsUsed);
}
