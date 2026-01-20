namespace Vyro.Api.Settings;

public class JwtSettings
{
    public string Secret { get; set; } = "your-secret-key-change-this-in-production-min-32-chars";
    public int ExpirationInDays { get; set; } = 7;
}

