using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Models;
using Vyro.Api.Services;

namespace Vyro.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ShopController : ControllerBase
{
    private readonly IMongoDatabase _database;
    private readonly IEmailService _emailService;

    public ShopController(IMongoDatabase database, IEmailService emailService)
    {
        _database = database;
        _emailService = emailService;
    }

    private IMongoCollection<Product> Products => _database.GetCollection<Product>("products");
    private IMongoCollection<User> Users => _database.GetCollection<User>("users");

    // Get all active products
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var products = await Products.Find(p => p.IsActive).ToListAsync();
            return Ok(products);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Get single product by id
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        try
        {
            var product = await Products.Find(p => p.Id == id).FirstOrDefaultAsync();
            if (product == null)
            {
                return NotFound(new { message = "Product not found" });
            }
            return Ok(product);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }

    // Redeem a product (requires auth)
    [HttpPost("{id}/redeem")]
    [Authorize]
    public async Task<IActionResult> RedeemProduct(string id)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null)
            {
                return Unauthorized();
            }

            var user = await Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            var product = await Products.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();
            if (product == null)
            {
                return NotFound(new { message = "Product not found or inactive" });
            }

            // Check if user has enough points
            if (user.Points < product.PointsCost)
            {
                return BadRequest(new { message = "Insufficient points" });
            }

            // Check stock if applicable
            if (product.Stock >= 0 && product.Stock == 0)
            {
                return BadRequest(new { message = "Product out of stock" });
            }

            // Deduct points
            user.Points -= product.PointsCost;
            await Users.ReplaceOneAsync(u => u.Id == userId, user);

            // Update stock if applicable
            if (product.Stock > 0)
            {
                product.Stock -= 1;
                await Products.ReplaceOneAsync(p => p.Id == id, product);
            }

            // Send email notification
            try
            {
                await _emailService.SendProductRedeemedEmailAsync(
                    user.Email,
                    user.Name,
                    product.Name,
                    product.PointsCost
                );
            }
            catch
            {
                // Don't fail if email fails
            }

            return Ok(new { 
                message = "Product redeemed successfully!", 
                product = product,
                remainingPoints = user.Points
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = ex.Message });
        }
    }
}
