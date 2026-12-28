export interface LevelTier {
  level: number;
  xpRequired: number;
  emblem: string;
  unlocks: string;
}

export const levelTiers: LevelTier[] = [
  { level: 1, xpRequired: 0, emblem: 'Pathfinder', unlocks: 'Base profile emblem' },
  { level: 5, xpRequired: 3000, emblem: 'Pace Rookie', unlocks: 'Profile flair + streak badge' },
  { level: 10, xpRequired: 8000, emblem: 'Trailblazer', unlocks: 'Exclusive challenge access' },
  { level: 15, xpRequired: 14000, emblem: 'Gearhead', unlocks: 'Shop discount tier' },
  { level: 20, xpRequired: 20000, emblem: 'Afterburner', unlocks: 'Premium reward pool' },
  { level: 25, xpRequired: 28333, emblem: 'Iron Link', unlocks: 'Elite challenges' },
  { level: 30, xpRequired: 36667, emblem: 'World Walker', unlocks: 'Rare badges' },
  { level: 40, xpRequired: 56667, emblem: 'Road Legend', unlocks: 'Elite reward pool' },
  { level: 50, xpRequired: 80000, emblem: 'Mythic Rider', unlocks: 'Max rank rewards' },
];

export const earnMethods = [
  {
    icon: '01',
    title: 'Complete challenges',
    body: 'Finish running, strength, cycling, and step goals to earn XP and coins in one go.',
  },
  {
    icon: '02',
    title: 'Keep your streak',
    body: 'Train on consecutive days to multiply your progress and unlock bonus coins.',
  },
  {
    icon: '03',
    title: 'Daily spin',
    body: 'Spin the wheel once a day inside the app for a chance to win coins and bonus rewards. Free users watch a short ad — Premium members spin for free.',
  },
  {
    icon: '04',
    title: 'Level up with XP',
    body: 'XP raises your rank and unlocks emblems — your public proof of consistency.',
  },
];

export const spendCategories = [
  { icon: '01', title: 'Shop rewards', body: 'Redeem coins for exclusive in-game items and cosmetics in the Vyro shop.' },
  { icon: '02', title: 'Badges & emblems', body: 'Show off milestones on your profile and in the app.' },
  { icon: '03', title: 'Exclusive perks', body: 'Higher ranks unlock better shop items and elite challenges.' },
];
