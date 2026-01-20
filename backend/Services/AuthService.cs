using Microsoft.IdentityModel.Tokens;
using MongoDB.Driver;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Vyro.Api.DTOs;
using Vyro.Api.Models;
using Vyro.Api.Settings;

namespace Vyro.Api.Services;

public class AuthService : IAuthService
{
    private readonly IMongoDatabase _database;
    private readonly JwtSettings _jwtSettings;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _configuration;

    public AuthService(IMongoDatabase database, IConfiguration configuration, IEmailService emailService)
    {
        _database = database;
        _configuration = configuration;
        _jwtSettings = configuration.GetSection("JwtSettings").Get<JwtSettings>() ?? new JwtSettings();
        _emailService = emailService;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto registerDto)
    {
        // Check if email already exists
        var existingUser = await Users.Find(u => u.Email == registerDto.Email.ToLower()).FirstOrDefaultAsync();
        if (existingUser != null)
        {
            throw new Exception("User already exists");
        }

        // Hash password with BCrypt
        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(registerDto.Password);

        // Check if email is in admin list
        var adminSettings = _configuration.GetSection("AdminSettings").Get<AdminSettings>() ?? new AdminSettings();
        var isAdmin = adminSettings.AdminEmails?.Contains(registerDto.Email.ToLower()) ?? false;

        // Create new user
        var user = new User
        {
            Email = registerDto.Email.ToLower(),
            Password = hashedPassword,
            Name = registerDto.Name,
            Points = 0,
            Role = isAdmin ? "admin" : "user",
            CreatedAt = DateTime.UtcNow
        };

        await Users.InsertOneAsync(user);

        // Send welcome email
        try
        {
            await _emailService.SendWelcomeEmailAsync(user.Email, user.Name);
        }
        catch
        {
            // Don't fail registration if email fails
        }

        // Generate JWT token
        var token = GenerateToken(user.Id!);

        return new AuthResponseDto
        {
            Token = token,
            User = new UserDto
            {
                Id = user.Id!,
                Email = user.Email,
                Name = user.Name,
                Points = user.Points,
                Role = user.Role ?? "user" // Default to "user" if role is null
            }
        };
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto loginDto)
    {
        // Find user by email
        var user = await Users.Find(u => u.Email == loginDto.Email.ToLower()).FirstOrDefaultAsync();
        if (user == null)
        {
            throw new Exception("Invalid credentials");
        }

        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, user.Password))
        {
            throw new Exception("Invalid credentials");
        }

        // Generate token and return
        var token = GenerateToken(user.Id!);

        return new AuthResponseDto
        {
            Token = token,
            User = new UserDto
            {
                Id = user.Id!,
                Email = user.Email,
                Name = user.Name,
                Points = user.Points,
                Role = user.Role ?? "user" // Default to "user" if role is null
            }
        };
    }

    // Generate JWT token for user
    public string GenerateToken(string userId)
    {
        var key = Encoding.ASCII.GetBytes(_jwtSettings.Secret);
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId)
            }),
            Expires = DateTime.UtcNow.AddDays(_jwtSettings.ExpirationInDays),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(key),
                SecurityAlgorithms.HmacSha256Signature)
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}

