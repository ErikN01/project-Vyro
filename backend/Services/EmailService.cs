namespace Vyro.Api.Services;

public class EmailService : IEmailService
{
    private readonly ILogger<EmailService> _logger;
    private readonly IConfiguration _configuration;

    public EmailService(ILogger<EmailService> logger, IConfiguration configuration)
    {
        _logger = logger;
        _configuration = configuration;
    }

    // Send welcome email when user registers
    public async Task SendWelcomeEmailAsync(string email, string name)
    {
        try
        {
            // TODO: Implement actual email sending (SMTP, SendGrid, etc.)
            // For now, just log it
            _logger.LogInformation($"Welcome email sent to {email} for user {name}");
            
            // Example with SMTP (uncomment and configure when ready):
            /*
            using var client = new SmtpClient("smtp.gmail.com", 587);
            client.EnableSsl = true;
            client.Credentials = new NetworkCredential("your-email@gmail.com", "your-password");
            
            var mailMessage = new MailMessage
            {
                From = new MailAddress("noreply@vyro.com"),
                Subject = "Welcome to Vyro!",
                Body = $"Hi {name}, welcome to Vyro! Start earning rewards for your fitness journey.",
                IsBodyHtml = true
            };
            mailMessage.To.Add(email);
            
            await client.SendMailAsync(mailMessage);
            */
            
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send welcome email to {email}");
        }
    }

    // Send email when challenge is completed
    public async Task SendChallengeCompletedEmailAsync(string email, string name, string challengeTitle, string rewardDescription)
    {
        try
        {
            _logger.LogInformation($"Challenge completed email sent to {email} - Challenge: {challengeTitle}");
            // TODO: Implement actual email sending
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send challenge completed email to {email}");
        }
    }

    // Send email when product is redeemed
    public async Task SendProductRedeemedEmailAsync(string email, string name, string productName, int pointsUsed)
    {
        try
        {
            _logger.LogInformation($"Product redeemed email sent to {email} - Product: {productName}, Points: {pointsUsed}");
            // TODO: Implement actual email sending
            await Task.CompletedTask;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send product redeemed email to {email}");
        }
    }
}
