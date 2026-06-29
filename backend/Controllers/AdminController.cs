using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Models;
using Vyro.Api.DTOs;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdminController : ControllerBase
{
    private readonly IMongoDatabase _database;

    public AdminController(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");
    private IMongoCollection<Product> Products => _database.GetCollection<Product>("products");
    private IMongoCollection<Challenge> Challenges => _database.GetCollection<Challenge>("challenges");

    // Check if current user is admin
    private async Task<bool> IsAdminAsync()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null) return false;

        var user = await Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
        return user?.Role == "admin";
    }

    // ========== PRODUCTS MANAGEMENT ==========

    // Get all products (admin only)
    [HttpGet("products")]
    public async Task<IActionResult> GetAllProducts()
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var products = await Products.Find(_ => true).ToListAsync();
            return Ok(products);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Create new product
    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductDto productDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var product = new Product
            {
                Name = productDto.Name,
                Description = productDto.Description,
                Category = productDto.Category,
                PointsCost = productDto.PointsCost,
                ImageUrl = productDto.ImageUrl,
                Stock = productDto.Stock,
                IsActive = productDto.IsActive,
                CreatedAt = DateTime.UtcNow
            };

            await Products.InsertOneAsync(product);
            return CreatedAtAction(nameof(GetAllProducts), product);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Update product
    [HttpPut("products/{id}")]
    public async Task<IActionResult> UpdateProduct(string id, [FromBody] UpdateProductDto productDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var product = await Products.Find(p => p.Id == id).FirstOrDefaultAsync();
            if (product == null)
            {
                return NotFound(new { message = "Product not found" });
            }

            product.Name = productDto.Name ?? product.Name;
            product.Description = productDto.Description ?? product.Description;
            product.Category = productDto.Category ?? product.Category;
            if (productDto.PointsCost.HasValue) product.PointsCost = productDto.PointsCost.Value;
            if (productDto.ImageUrl != null) product.ImageUrl = productDto.ImageUrl;
            if (productDto.Stock.HasValue) product.Stock = productDto.Stock.Value;
            if (productDto.IsActive.HasValue) product.IsActive = productDto.IsActive.Value;

            await Products.ReplaceOneAsync(p => p.Id == id, product);
            return Ok(product);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Delete product
    [HttpDelete("products/{id}")]
    public async Task<IActionResult> DeleteProduct(string id)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var result = await Products.DeleteOneAsync(p => p.Id == id);
            if (result.DeletedCount == 0)
            {
                return NotFound(new { message = "Product not found" });
            }
            return Ok(new { message = "Product deleted successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // ========== CHALLENGES MANAGEMENT ==========

    // Get all challenges (admin only)
    [HttpGet("challenges")]
    public async Task<IActionResult> GetAllChallenges()
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var challenges = await Challenges.Find(_ => true).ToListAsync();
            return Ok(challenges);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Create new challenge
    [HttpPost("challenges")]
    public async Task<IActionResult> CreateChallenge([FromBody] CreateChallengeDto challengeDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var challenge = new Challenge
            {
                Title = challengeDto.Title,
                Description = challengeDto.Description,
                ExerciseType = challengeDto.ExerciseType,
                TargetDistance = challengeDto.TargetDistance,
                TargetDuration = challengeDto.TargetDuration,
                TargetReps = challengeDto.TargetReps,
                Reward = challengeDto.Reward,
                XpReward = challengeDto.XpReward > 0 ? challengeDto.XpReward : 100,
                Difficulty = challengeDto.Difficulty ?? "medium",
                IsActive = challengeDto.IsActive ?? true,
                CreatedAt = DateTime.UtcNow
            };

            await Challenges.InsertOneAsync(challenge);
            return CreatedAtAction(nameof(GetAllChallenges), challenge);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Update challenge
    [HttpPut("challenges/{id}")]
    public async Task<IActionResult> UpdateChallenge(string id, [FromBody] UpdateChallengeDto challengeDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var challenge = await Challenges.Find(c => c.Id == id).FirstOrDefaultAsync();
            if (challenge == null)
            {
                return NotFound(new { message = "Challenge not found" });
            }

            if (challengeDto.Title != null) challenge.Title = challengeDto.Title;
            if (challengeDto.Description != null) challenge.Description = challengeDto.Description;
            if (challengeDto.ExerciseType != null) challenge.ExerciseType = challengeDto.ExerciseType;
            if (challengeDto.TargetDistance.HasValue) challenge.TargetDistance = challengeDto.TargetDistance;
            if (challengeDto.TargetDuration.HasValue) challenge.TargetDuration = challengeDto.TargetDuration;
            if (challengeDto.TargetReps.HasValue) challenge.TargetReps = challengeDto.TargetReps;
            if (challengeDto.Reward != null) challenge.Reward = challengeDto.Reward;
            if (challengeDto.XpReward.HasValue && challengeDto.XpReward > 0) challenge.XpReward = challengeDto.XpReward.Value;
            if (challengeDto.Difficulty != null) challenge.Difficulty = challengeDto.Difficulty;
            if (challengeDto.IsActive.HasValue) challenge.IsActive = challengeDto.IsActive.Value;

            await Challenges.ReplaceOneAsync(c => c.Id == id, challenge);
            return Ok(challenge);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Delete challenge
    [HttpDelete("challenges/{id}")]
    public async Task<IActionResult> DeleteChallenge(string id)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var result = await Challenges.DeleteOneAsync(c => c.Id == id);
            if (result.DeletedCount == 0)
            {
                return NotFound(new { message = "Challenge not found" });
            }
            return Ok(new { message = "Challenge deleted successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // ========== USERS MANAGEMENT ==========

    // Get all users (admin only)
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var users = await Users.Find(_ => true)
                .Project(u => new
                {
                    id = u.Id,
                    email = u.Email,
                    name = u.Name,
                    points = u.Points,
                    role = u.Role,
                    isBanned = u.IsBanned,
                    isSuspended = u.IsSuspended,
                    suspendedUntil = u.SuspendedUntil,
                    banReason = u.BanReason,
                    completedChallenges = u.CompletedChallenges.Count,
                    createdAt = u.CreatedAt
                })
                .ToListAsync();
            return Ok(users);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    private static UserAdminDto ToAdminDto(User u) => new()
    {
        Id = u.Id,
        Email = u.Email,
        Name = u.Name,
        Points = u.Points,
        Role = u.Role,
        IsBanned = u.IsBanned,
        IsSuspended = u.IsSuspended,
        SuspendedUntil = u.SuspendedUntil,
        BanReason = u.BanReason,
        CreatedAt = u.CreatedAt
    };

    // Update user role
    [HttpPut("users/{id}/role")]
    public async Task<IActionResult> UpdateUserRole(string id, [FromBody] UpdateRoleDto roleDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.Role = roleDto.Role;
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User role updated", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Ban user
    [HttpPost("users/{id}/ban")]
    public async Task<IActionResult> BanUser(string id, [FromBody] BanUserDto banDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.IsBanned = true;
            user.BanReason = banDto.Reason;
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User banned successfully", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Unban user
    [HttpPost("users/{id}/unban")]
    public async Task<IActionResult> UnbanUser(string id)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.IsBanned = false;
            user.BanReason = null;
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User unbanned successfully", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Suspend user
    [HttpPost("users/{id}/suspend")]
    public async Task<IActionResult> SuspendUser(string id, [FromBody] SuspendUserDto suspendDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.IsSuspended = true;
            if (suspendDto.Days > 0)
            {
                user.SuspendedUntil = DateTime.UtcNow.AddDays(suspendDto.Days);
            }
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User suspended successfully", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Unsuspend user
    [HttpPost("users/{id}/unsuspend")]
    public async Task<IActionResult> UnsuspendUser(string id)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.IsSuspended = false;
            user.SuspendedUntil = null;
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User unsuspended successfully", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Give reward (points) to user
    [HttpPost("users/{id}/reward")]
    public async Task<IActionResult> GiveReward(string id, [FromBody] GiveRewardDto rewardDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.Points += rewardDto.Points;
            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = $"Reward given: {rewardDto.Points} points", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Update user data
    [HttpPut("users/{id}")]
    public async Task<IActionResult> UpdateUser(string id, [FromBody] UpdateUserDto updateDto)
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var user = await Users.Find(u => u.Id == id).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            if (updateDto.Name != null) user.Name = updateDto.Name;
            if (updateDto.Email != null) user.Email = updateDto.Email.ToLower();
            if (updateDto.Points.HasValue) user.Points = updateDto.Points.Value;

            await Users.ReplaceOneAsync(u => u.Id == id, user);
            return Ok(new { message = "User updated successfully", user = ToAdminDto(user) });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get statistics
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        if (!await IsAdminAsync())
        {
            return Forbid();
        }

        try
        {
            var totalUsers = await Users.CountDocumentsAsync(_ => true);
            var totalProducts = await Products.CountDocumentsAsync(_ => true);
            var totalChallenges = await Challenges.CountDocumentsAsync(_ => true);
            var activeChallenges = await Challenges.CountDocumentsAsync(c => c.IsActive);

            return Ok(new
            {
                totalUsers,
                totalProducts,
                totalChallenges,
                activeChallenges
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
