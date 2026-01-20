using MongoDB.Driver;
using Vyro.Api.Models;

namespace Vyro.Api.Services;

public class UserService : IUserService
{
    private readonly IMongoDatabase _database;

    public UserService(IMongoDatabase database)
    {
        _database = database;
    }

    private IMongoCollection<User> Users => _database.GetCollection<User>("users");

    public async Task<User?> GetUserByIdAsync(string userId)
    {
        return await Users.Find(u => u.Id == userId).FirstOrDefaultAsync();
    }
}

