export interface ShowcaseChallenge {
  id: string;
  title: string;
  description: string;
  exerciseType: string;
  difficulty: 'easy' | 'medium' | 'hard';
  durationLabel: string;
  xpReward: number;
  coinReward: number;
  participants: number;
  status: 'live' | 'upcoming';
  startsIn?: string;
}

export const showcaseChallenges: ShowcaseChallenge[] = [
  {
    id: 'showcase-10k-run',
    title: '10K Spring Run',
    description: 'Log 10 km of running this week. Perfect if you want a clear goal and a fast XP boost.',
    exerciseType: 'Running',
    difficulty: 'medium',
    durationLabel: '7 days',
    xpReward: 500,
    coinReward: 120,
    participants: 2840,
    status: 'live',
  },
  {
    id: 'showcase-daily-steps',
    title: 'Daily Step Streak',
    description: 'Hit 8,000 steps for 5 days in a row. Stay consistent and watch your rank climb.',
    exerciseType: 'Walking',
    difficulty: 'easy',
    durationLabel: '5 days',
    xpReward: 300,
    coinReward: 75,
    participants: 5120,
    status: 'live',
  },
  {
    id: 'showcase-strength-surge',
    title: 'Strength Surge',
    description: 'Complete 4 strength sessions with at least 30 minutes each. Built for gym regulars.',
    exerciseType: 'Strength',
    difficulty: 'hard',
    durationLabel: '10 days',
    xpReward: 750,
    coinReward: 200,
    participants: 960,
    status: 'live',
  },
  {
    id: 'showcase-weekend-ride',
    title: 'Weekend Ride Challenge',
    description: 'Cycle 25 km over the weekend. Opens Friday — join early and ride with the community.',
    exerciseType: 'Cycling',
    difficulty: 'medium',
    durationLabel: '3 days',
    xpReward: 450,
    coinReward: 100,
    participants: 0,
    status: 'upcoming',
    startsIn: 'Opens Friday',
  },
];
