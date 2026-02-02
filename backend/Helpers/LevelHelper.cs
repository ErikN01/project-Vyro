namespace Vyro.Api.Helpers;

public static class LevelHelper
{
    private static readonly (int Xp, int Level)[] Anchors =
    {
        (0, 1), (3000, 5), (8000, 10), (20000, 20), (45000, 35), (80000, 50)
    };

    private static readonly (int Level, string EmblemKey)[] EmblemTiers =
    {
        (1, "pathfinder"),
        (5, "pace-rookie"),
        (10, "trailblazer"),
        (15, "gearhead"),
        (20, "afterburner"),
        (25, "iron-link"),
        (30, "world-walker"),
        (40, "road-legend"),
        (50, "mythic-rider")
    };

    public static int GetLevelFromXp(int xp)
    {
        if (xp <= 0) return 1;
        if (xp >= 80000) return 50;

        for (var i = Anchors.Length - 1; i >= 0; i--)
        {
            if (xp >= Anchors[i].Xp)
            {
                if (i == Anchors.Length - 1) return Anchors[i].Level;
                var (x0, l0) = Anchors[i];
                var (x1, l1) = Anchors[i + 1];
                var fraction = (double)(xp - x0) / (x1 - x0);
                return l0 + (int)Math.Round(fraction * (l1 - l0));
            }
        }

        return 1;
    }

    public static string GetEmblemForLevel(int level)
    {
        var current = "pathfinder";
        foreach (var (tierLevel, key) in EmblemTiers)
        {
            if (level >= tierLevel)
                current = key;
        }
        return current;
    }
}
