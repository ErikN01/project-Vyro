using System.Text.Json;
using MongoDB.Driver;
using Vyro.Api.Models;

namespace Vyro.Api.Seed;

public static class ShopCatalogSeeder
{
    private sealed record SeedFile(string? SourceFile, int Count, List<SeedProduct> Products);
    private sealed record SeedProduct(
        string Name,
        string Description,
        string Category,
        int PointsCost,
        int Stock,
        bool IsActive,
        string? ImageUrl);

    public static async Task SeedAsync(IServiceProvider services, IWebHostEnvironment env, ILogger logger, CancellationToken ct = default)
    {
        var enabled = string.Equals(Environment.GetEnvironmentVariable("SEED_SHOP_CATALOG"), "true", StringComparison.OrdinalIgnoreCase);
        if (!enabled)
        {
            return;
        }

        // Safety: avoid accidentally seeding production unless explicitly enabled.
        if (env.IsProduction())
        {
            logger.LogWarning("SEED_SHOP_CATALOG is true in Production. Seeding will still run.");
        }

        var filePath = Path.Combine(env.ContentRootPath, "Seed", "shop-catalog.products.json");
        if (!File.Exists(filePath))
        {
            logger.LogWarning("Seed file not found at {FilePath}. Skipping.", filePath);
            return;
        }

        SeedFile? seed;
        try
        {
            var json = await File.ReadAllTextAsync(filePath, ct);
            seed = JsonSerializer.Deserialize<SeedFile>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to read/parse seed file {FilePath}", filePath);
            return;
        }

        if (seed?.Products == null || seed.Products.Count == 0)
        {
            logger.LogWarning("Seed file contained no products. Skipping.");
            return;
        }

        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<IMongoDatabase>();
        var products = db.GetCollection<Product>("products");

        var upserts = 0;
        foreach (var p in seed.Products)
        {
            var filter = Builders<Product>.Filter.Eq(x => x.Name, p.Name);
            var update = Builders<Product>.Update
                .Set(x => x.Description, p.Description)
                .Set(x => x.Category, p.Category)
                .Set(x => x.PointsCost, p.PointsCost)
                .Set(x => x.Stock, p.Stock)
                .Set(x => x.IsActive, p.IsActive)
                .Set(x => x.ImageUrl, p.ImageUrl)
                .SetOnInsert(x => x.CreatedAt, DateTime.UtcNow);

            var result = await products.UpdateOneAsync(filter, update, new UpdateOptions { IsUpsert = true }, ct);
            if (result.UpsertedId != null || result.ModifiedCount > 0)
            {
                upserts++;
            }
        }

        logger.LogInformation("Seeded shop catalog: {Count} products processed, {Upserts} inserted/updated. Source: {Source}",
            seed.Products.Count, upserts, seed.SourceFile ?? "unknown");
    }
}

