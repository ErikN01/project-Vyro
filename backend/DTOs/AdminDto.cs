using Vyro.Api.Models;

namespace Vyro.Api.DTOs;

public class CreateProductDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public int PointsCost { get; set; }
    public string? ImageUrl { get; set; }
    public int Stock { get; set; } = -1;
    public bool IsActive { get; set; } = true;
}

public class UpdateProductDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? Category { get; set; }
    public int? PointsCost { get; set; }
    public string? ImageUrl { get; set; }
    public int? Stock { get; set; }
    public bool? IsActive { get; set; }
}

public class CreateChallengeDto
{
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ExerciseType { get; set; } = string.Empty;
    public double? TargetDistance { get; set; }
    public int? TargetDuration { get; set; }
    public int? TargetReps { get; set; }
    public Reward Reward { get; set; } = new();
    public int XpReward { get; set; } = 100;
    public string? Difficulty { get; set; }
    public bool? IsActive { get; set; }
}

public class UpdateChallengeDto
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public string? ExerciseType { get; set; }
    public double? TargetDistance { get; set; }
    public int? TargetDuration { get; set; }
    public int? TargetReps { get; set; }
    public Reward? Reward { get; set; }
    public int? XpReward { get; set; }
    public string? Difficulty { get; set; }
    public bool? IsActive { get; set; }
}

public class UpdateRoleDto
{
    public string Role { get; set; } = "user";
}

public class BanUserDto
{
    public string? Reason { get; set; }
}

public class SuspendUserDto
{
    public int Days { get; set; } = 0; // 0 means indefinite
}

public class GiveRewardDto
{
    public int Points { get; set; }
}

public class UpdateUserDto
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public int? Points { get; set; }
}

public class UserAdminDto
{
    public string? Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int Points { get; set; }
    public string Role { get; set; } = "user";
    public bool IsBanned { get; set; }
    public bool IsSuspended { get; set; }
    public DateTime? SuspendedUntil { get; set; }
    public string? BanReason { get; set; }
    public DateTime CreatedAt { get; set; }
}
