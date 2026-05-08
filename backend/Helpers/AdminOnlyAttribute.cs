using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using MongoDB.Driver;
using System.Security.Claims;
using Vyro.Api.Models;

namespace Vyro.Api.Helpers;

/// <summary>
/// Authorization filter that allows access only to authenticated users
/// whose stored user role is "admin".
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class AdminOnlyAttribute : Attribute, IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;

        if (user?.Identity?.IsAuthenticated != true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var userId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrWhiteSpace(userId))
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var database = context.HttpContext.RequestServices.GetService<IMongoDatabase>();
        if (database == null)
        {
            context.Result = new StatusCodeResult(StatusCodes.Status500InternalServerError);
            return;
        }

        var users = database.GetCollection<User>("users");
        var dbUser = await users.Find(u => u.Id == userId).FirstOrDefaultAsync();

        if (!string.Equals(dbUser?.Role, "admin", StringComparison.OrdinalIgnoreCase))
        {
            context.Result = new ForbidResult();
        }
    }
}

