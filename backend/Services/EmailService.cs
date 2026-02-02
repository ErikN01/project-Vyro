using SendGrid;
using SendGrid.Helpers.Mail;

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

    private async Task SendEmailAsync(string toEmail, string toName, string subject, string plainTextContent, string htmlContent)
    {
        var apiKey = _configuration["SendGridSettings:ApiKey"];
        var fromEmail = _configuration["SendGridSettings:FromEmail"] ?? "noreply@vyro.com";
        var fromName = _configuration["SendGridSettings:FromName"] ?? "Vyro Team";

        if (string.IsNullOrEmpty(apiKey) || apiKey.StartsWith("YOUR_") || apiKey.StartsWith("REPLACE_") || apiKey.Contains("USE_ENVIRONMENT"))
        {
            _logger.LogWarning("SendGrid API key not configured. Email not sent (waitlist welcome & password reset).");
            return;
        }

        try
        {
            _logger.LogInformation($"Attempting to send email to {toEmail} from {fromEmail}");

            var client = new SendGridClient(apiKey);
            var from = new EmailAddress(fromEmail, fromName);
            var to = new EmailAddress(toEmail, toName);
            var msg = MailHelper.CreateSingleEmail(from, to, subject, plainTextContent, htmlContent);

            var response = await client.SendEmailAsync(msg);
            
            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation($"✅ Email sent successfully to {toEmail}");
            }
            else
            {
                var errorBody = await response.Body.ReadAsStringAsync();
                _logger.LogError($"❌ Failed to send email to {toEmail}. Status: {response.StatusCode}, Body: {errorBody}");
                throw new Exception($"SendGrid error: {response.StatusCode} - {errorBody}");
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Exception while sending email to {toEmail}: {ex.Message}");
            throw;
        }
    }

    public async Task SendWelcomeEmailAsync(string email, string? name)
    {
        try
        {
            var displayName = string.IsNullOrWhiteSpace(name) ? "there" : name;
            var subject = "Welcome to Vyro!";
            var plainText = $"Hi {displayName},\n\nWelcome to Vyro!\n\nYou're now on our waitlist. We're building a platform where you can earn rewards for your fitness journey by completing challenges and reaching your goals.\n\nWe'll notify you as soon as we launch!\n\nSee you soon,\nThe Vyro Team";
            var htmlContent = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
                    <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
                        <h1 style='color: white; margin: 0;'>Welcome to Vyro!</h1>
                    </div>
                    <div style='background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;'>
                        <h2 style='color: #667eea; margin-top: 0;'>Hi {displayName}!</h2>
                        <p>Welcome to Vyro!</p>
                        <p>You're now on our waitlist. We're building a platform where you can earn rewards for your fitness journey by completing challenges and reaching your goals.</p>
                        <p>We'll notify you as soon as we launch!</p>
                        <br>
                        <p style='color: #666; font-size: 14px;'>See you soon,<br><strong>The Vyro Team</strong></p>
                    </div>
                </body>
                </html>";

            await SendEmailAsync(email, displayName, subject, plainText, htmlContent);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send welcome email to {email}");
        }
    }

    public async Task SendPasswordResetEmailAsync(string email, string resetLink)
    {
        try
        {
            var subject = "Reset your Vyro password";
            var plainText = $"Hi,\n\nYou requested a password reset. Click the link below to set a new password:\n\n{resetLink}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.\n\nThe Vyro Team";
            var htmlContent = $@"
                <html>
                <body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;'>
                    <div style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;'>
                        <h1 style='color: white; margin: 0;'>Reset your password</h1>
                    </div>
                    <div style='background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;'>
                        <p>You requested a password reset. Click the button below to set a new password:</p>
                        <p style='text-align: center; margin: 24px 0;'>
                            <a href='{resetLink}' style='background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: 600;'>Set new password</a>
                        </p>
                        <p style='color: #666; font-size: 14px;'>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
                        <p style='color: #666; font-size: 14px;'>The Vyro Team</p>
                    </div>
                </body>
                </html>";
            await SendEmailAsync(email, email, subject, plainText, htmlContent);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send password reset email to {email}");
            throw;
        }
    }
}
