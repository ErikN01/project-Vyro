export interface ShowcaseChallenge {
  id: string;
  title: string;
  description: string;
  exerciseType: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'elite';
  durationLabel: string;
  xpReward: number;
  coinReward: number;
  participants: number;
  status: 'live' | 'upcoming';
  startsIn?: string;
}

export const showcaseChallenges: ShowcaseChallenge[] = [
  {
    id: 'showcase-daily-steps-starter',
    title: 'Daily Steps Starter',
    description: 'Complete 3,000 steps. A great way to kick off your fitness journey and earn your first rewards.',
    exerciseType: 'Walking',
    difficulty: 'easy',
    durationLabel: '1 day',
    xpReward: 100,
    coinReward: 10,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-runners-start',
    title: "Runner's Start",
    description: 'Complete a 2.5 km run. Short, sharp, and a solid start for any runner.',
    exerciseType: 'Running',
    difficulty: 'medium',
    durationLabel: '1 day',
    xpReward: 220,
    coinReward: 22,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-cycle-flow',
    title: 'Cycle Flow',
    description: 'Complete an 8 km cycle. Spin your way to more coins and XP.',
    exerciseType: 'Cycling',
    difficulty: 'medium',
    durationLabel: '1 day',
    xpReward: 220,
    coinReward: 22,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-step-master',
    title: 'Step Master',
    description: 'Complete 12,000 steps in a single day. Push your daily movement to the limit.',
    exerciseType: 'Walking',
    difficulty: 'hard',
    durationLabel: '1 day',
    xpReward: 400,
    coinReward: 40,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-weekly-step-goal',
    title: 'Weekly Step Goal',
    description: 'Reach 50,000 steps in 7 days. Stay consistent and rack up big rewards by the end of the week.',
    exerciseType: 'Walking',
    difficulty: 'medium',
    durationLabel: '7 days',
    xpReward: 500,
    coinReward: 50,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-weekly-run-goal',
    title: 'Weekly Run Goal',
    description: 'Run 15 km total in 7 days. Build your weekly mileage and earn hard-tier rewards.',
    exerciseType: 'Running',
    difficulty: 'hard',
    durationLabel: '7 days',
    xpReward: 600,
    coinReward: 60,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-weekly-cycle-goal',
    title: 'Weekly Cycle Goal',
    description: 'Cycle 40 km total in 7 days. A week of riding that earns you serious XP.',
    exerciseType: 'Cycling',
    difficulty: 'hard',
    durationLabel: '7 days',
    xpReward: 600,
    coinReward: 60,
    participants: 0,
    status: 'live',
  },
  {
    id: 'showcase-weekly-combo-goal',
    title: 'Weekly Combo Goal',
    description: 'Reach 35,000 steps, run 8 km, and cycle 20 km in 7 days. The ultimate mixed-activity challenge.',
    exerciseType: 'Mixed',
    difficulty: 'elite',
    durationLabel: '7 days',
    xpReward: 900,
    coinReward: 90,
    participants: 0,
    status: 'live',
  },
];
