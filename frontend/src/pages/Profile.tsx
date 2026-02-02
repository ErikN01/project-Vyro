import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

interface UserData {
  id: string;
  email: string;
  name: string;
  points: number;
  xp: number;
  level: number;
  emblem: string;
  role?: string;
  completedChallenges: any[];
}

const emblemNames: Record<string, string> = {
  'pathfinder': 'Pathfinder',
  'pace-rookie': 'Pace Rookie',
  'trailblazer': 'Trailblazer',
  'gearhead': 'Gearhead',
  'afterburner': 'Afterburner',
  'iron-link': 'Iron Link',
  'world-walker': 'World Walker',
  'road-legend': 'Road Legend',
  'mythic-rider': 'Mythic Rider',
};

const emblemFileNames: Record<string, string> = {
  'pathfinder': 'pathfinder',
  'pace-rookie': 'pace rookie',
  'trailblazer': 'trailblazer',
  'gearhead': 'gearhead',
  'afterburner': 'afterburner',
  'iron-link': 'iron link',
  'world-walker': 'world walker',
  'road-legend': 'road legend',
  'mythic-rider': 'mythic rider',
};

const emblemTiers: { level: number; xpRequired: number; emblemKey: string }[] = [
  { level: 1, xpRequired: 0, emblemKey: 'pathfinder' },
  { level: 5, xpRequired: 3000, emblemKey: 'pace-rookie' },
  { level: 10, xpRequired: 8000, emblemKey: 'trailblazer' },
  { level: 15, xpRequired: 14000, emblemKey: 'gearhead' },
  { level: 20, xpRequired: 20000, emblemKey: 'afterburner' },
  { level: 25, xpRequired: 28333, emblemKey: 'iron-link' },
  { level: 30, xpRequired: 36667, emblemKey: 'world-walker' },
  { level: 40, xpRequired: 56667, emblemKey: 'road-legend' },
  { level: 50, xpRequired: 80000, emblemKey: 'mythic-rider' },
];

const Profile = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get('/api/users/me');
      setUserData(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading...</div>;
  }

  const emblemKey = userData?.emblem ?? 'pathfinder';
  const fileName = (emblemFileNames[emblemKey] ?? emblemKey) + '.png';
  const emblemUrl = `/images/emblems/${encodeURIComponent(fileName)}`;
  const emblemName = emblemNames[emblemKey] ?? emblemKey;

  return (
    <div className="profile-page">
      <header className="profile-header">
        <h1>Your Profile</h1>
        <span className="profile-name">{user?.name}</span>
      </header>

      <div className="profile-card">
        <div className="profile-card-inner">
          <section className="profile-emblem">
            <h2>Current Emblem</h2>
            <div className="emblem-wrapper">
              {!imgError ? (
                <img
                  src={emblemUrl}
                  alt={emblemName}
                  className="emblem-img"
                  onError={() => setImgError(true)}
                />
              ) : (
                <div className="emblem-placeholder">
                  <span className="emblem-placeholder-icon">🏅</span>
                  <span>{emblemName}</span>
                </div>
              )}
            </div>
            <p className="emblem-name">{emblemName}</p>
          </section>
          <section className="profile-stats-section">
            <h2>Progress</h2>
            <dl className="profile-stats">
              <div className="stat-row">
                <dt className="stat-label">Level</dt>
                <dd className="stat-value">{userData?.level ?? 1}</dd>
              </div>
              <div className="stat-row">
                <dt className="stat-label">Total XP</dt>
                <dd className="stat-value">{userData?.xp ?? 0}</dd>
              </div>
              <div className="stat-row">
                <dt className="stat-label">Points (shop)</dt>
                <dd className="stat-value">{userData?.points ?? 0}</dd>
              </div>
              <div className="stat-row">
                <dt className="stat-label">Challenges completed</dt>
                <dd className="stat-value">{userData?.completedChallenges?.length ?? 0}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className="profile-levels-section">
        <h2>Levels & emblems</h2>
        <p className="profile-levels-intro">XP needed to reach each level and unlock emblems.</p>
        <div className="emblem-tiers-grid">
          {emblemTiers.map((tier) => {
            const fileName = (emblemFileNames[tier.emblemKey] ?? tier.emblemKey) + '.png';
            const tierEmblemUrl = `/images/emblems/${encodeURIComponent(fileName)}`;
            const tierName = emblemNames[tier.emblemKey] ?? tier.emblemKey;
            const userXp = userData?.xp ?? 0;
            const isUnlocked = userXp >= tier.xpRequired;
            const isCurrent = (userData?.emblem ?? 'pathfinder') === tier.emblemKey;
            return (
              <div
                key={tier.emblemKey}
                className={`emblem-tier-card ${isCurrent ? 'emblem-tier-current' : ''} ${!isUnlocked ? 'emblem-tier-locked' : ''}`}
              >
                <div className="emblem-tier-img-wrap">
                  <img
                    src={tierEmblemUrl}
                    alt={tierName}
                    className="emblem-tier-img"
                  />
                </div>
                <div className="emblem-tier-info">
                  <span className="emblem-tier-name">{tierName}</span>
                  <span className="emblem-tier-level">Level {tier.level}</span>
                  <span className="emblem-tier-xp">{tier.xpRequired.toLocaleString()} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Profile;
