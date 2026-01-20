using Vyro.Api.Models;

namespace Vyro.Api.Services;

public interface IUserService
{
    Task<User?> GetUserByIdAsync(string userId);
}

