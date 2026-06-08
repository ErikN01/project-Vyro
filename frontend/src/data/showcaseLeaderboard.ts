export interface LeaderboardEntry {
  rank: number;
  name: string;
  emblem: string;
  level: number;
  xp: number;
  weeklyXp: number;
  country?: string;
}

export const showcaseLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: 'Sara K.', emblem: 'Road Legend', level: 42, xp: 58420, weeklyXp: 2340, country: 'NO' },
  { rank: 2, name: 'Marcus L.', emblem: 'World Walker', level: 38, xp: 52100, weeklyXp: 2180, country: 'SE' },
  { rank: 3, name: 'Emma R.', emblem: 'Iron Link', level: 35, xp: 48750, weeklyXp: 1950, country: 'DK' },
  { rank: 4, name: 'Jonas H.', emblem: 'Afterburner', level: 31, xp: 41200, weeklyXp: 1720, country: 'NO' },
  { rank: 5, name: 'Mia T.', emblem: 'Trailblazer', level: 28, xp: 36800, weeklyXp: 1580, country: 'FI' },
  { rank: 6, name: 'Oliver P.', emblem: 'Gearhead', level: 24, xp: 29400, weeklyXp: 1340, country: 'NO' },
  { rank: 7, name: 'Nora B.', emblem: 'Pace Rookie', level: 21, xp: 24100, weeklyXp: 1210, country: 'SE' },
  { rank: 8, name: 'Erik N.', emblem: 'Pathfinder', level: 18, xp: 19800, weeklyXp: 980, country: 'NO' },
  { rank: 9, name: 'Leo S.', emblem: 'Trailblazer', level: 16, xp: 16500, weeklyXp: 870, country: 'DK' },
  { rank: 10, name: 'Ida M.', emblem: 'Pace Rookie', level: 14, xp: 14200, weeklyXp: 760, country: 'NO' },
];
