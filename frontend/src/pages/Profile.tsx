import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DeleteAccountModal from '../components/DeleteAccountModal';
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
  { level: 1,  xpRequired: 0,       emblemKey: 'pathfinder'  },
  { level: 5,  xpRequired: 2090,    emblemKey: 'pace-rookie' },
  { level: 10, xpRequired: 7155,    emblemKey: 'trailblazer' },
  { level: 15, xpRequired: 15645,   emblemKey: 'gearhead'    },
  { level: 20, xpRequired: 28310,   emblemKey: 'afterburner' },
  { level: 25, xpRequired: 45900,   emblemKey: 'iron-link'   },
  { level: 30, xpRequired: 69165,   emblemKey: 'world-walker'},
  { level: 40, xpRequired: 135720,  emblemKey: 'road-legend' },
  { level: 50, xpRequired: 233975,  emblemKey: 'mythic-rider'},
];

const TIERS: { key: string; name: string; minXp: number; startLevel: number; img: string }[] = [
  { key: 'starter',  name: 'Starter',  minXp: 0,       startLevel: 1,  img: 'Orb_Locked.png'   },
  { key: 'bronze',   name: 'Bronze',   minXp: 1422,    startLevel: 4,  img: 'Orb_Bronze.png'   },
  { key: 'silver',   name: 'Silver',   minXp: 4760,    startLevel: 8,  img: 'Orb_Silver.png'   },
  { key: 'gold',     name: 'Gold',     minXp: 10098,   startLevel: 12, img: 'Orb_Gold.png'     },
  { key: 'platinum', name: 'Platinum', minXp: 28310,   startLevel: 20, img: 'Orb_Platinum.png' },
  { key: 'diamond',  name: 'Diamond',  minXp: 98855,   startLevel: 35, img: 'Orb_Diamond.png'  },
  { key: 'master',   name: 'Master',   minXp: 233975,  startLevel: 50, img: 'Orb_Master.png'   },
  { key: 'legend',   name: 'Legend',   minXp: 657675,  startLevel: 75, img: 'Orb_Legend.png'   },
];

const getCurrentTier = (xp: number) => {
  let current = TIERS[0];
  for (const t of TIERS) {
    if (xp >= t.minXp) current = t;
  }
  return current;
};

const Profile = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get('/api/users/me');
      setUserData(response.data);
    } catch {
      // API unavailable — show profile with Firebase user data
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

      <section className="profile-tiers-section">
        <h2>Tier progression</h2>
        {(() => {
          const userXp = userData?.xp ?? 0;
          const currentTier = getCurrentTier(userXp);
          const nextTier = TIERS[TIERS.findIndex(t => t.key === currentTier.key) + 1];
          return (
            <p className="profile-levels-intro">
              Current tier: <strong style={{ color: '#f8fafc' }}>{currentTier.name}</strong>
              {nextTier && (
                <> &mdash; <span style={{ color: '#64748b' }}>{(nextTier.minXp - userXp).toLocaleString()} XP to {nextTier.name}</span></>
              )}
            </p>
          );
        })()}
        <div className="tier-orbs-row">
          {TIERS.map((tier) => {
            const userXp = userData?.xp ?? 0;
            const isUnlocked = userXp >= tier.minXp;
            const isCurrent = getCurrentTier(userXp).key === tier.key;
            return (
              <div
                key={tier.key}
                className={`tier-orb-card${isCurrent ? ' tier-orb-current' : ''}${!isUnlocked ? ' tier-orb-locked' : ''}`}
              >
                <div className="tier-orb-img-wrap">
                  <img
                    src={`/images/tiers/${tier.img}`}
                    alt={tier.name}
                    className="tier-orb-img"
                  />
                </div>
                <div className="tier-orb-info">
                  <span className="tier-orb-name">{tier.name}</span>
                  <span className="tier-orb-level">Lv. {tier.startLevel}</span>
                  {tier.minXp > 0 && (
                    <span className="tier-orb-xp">{tier.minXp.toLocaleString()} XP</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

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

      <section className="profile-settings-section">
        <h2 className="profile-settings-title">Account settings</h2>

        <div className="profile-settings-card">
          <p className="profile-settings-label">Username</p>
          <p className="profile-settings-hint">
            Your username was set when you created your account.
          </p>
          <p className="profile-settings-username-value">{user?.username || user?.name}</p>
        </div>

        <div className="profile-danger-card">
          <div className="profile-danger-header">
            <div>
              <h3 className="profile-danger-title">Delete account</h3>
              <p className="profile-danger-desc">
                Permanently removes your account and all associated data. This cannot be undone.
              </p>
            </div>
            <button className="profile-danger-open-btn" onClick={() => setShowDeleteModal(true)}>
              Delete account
            </button>
          </div>
        </div>
      </section>

      {/* TEMP DEBUG — shows raw Firestore progress fields so we can confirm the schema */}
      {user?.firestoreProgress !== undefined ? (
        <section style={{ padding: '1.5rem', maxWidth: 720, margin: '0 auto' }}>
          <div style={{
            background: 'rgba(16,185,129,0.08)',
            border: '1px solid rgba(16,185,129,0.35)',
            borderRadius: 12,
            padding: '1.25rem 1.5rem',
          }}>
            <p style={{ color: '#34d399', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.75rem' }}>
              Firestore progress — raw fields (debug, will be removed)
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', color: '#94a3b8', fontWeight: 600, paddingBottom: '0.5rem', paddingRight: '1rem' }}>Field</th>
                  <th style={{ textAlign: 'left', color: '#94a3b8', fontWeight: 600, paddingBottom: '0.5rem' }}>Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(user.firestoreProgress).map(([key, val]) => (
                  <tr key={key} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <td style={{ color: '#a5b4fc', padding: '0.35rem 1rem 0.35rem 0', fontFamily: 'monospace' }}>{key}</td>
                    <td style={{ color: '#e2e8f0', padding: '0.35rem 0', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                      {Array.isArray(val) ? `[${(val as unknown[]).length} items] ${JSON.stringify(val)}` : String(val)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section style={{ padding: '0 1.5rem 1.5rem', maxWidth: 720, margin: '0 auto' }}>
          <div style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 12,
            padding: '1rem 1.5rem',
            fontSize: '0.875rem',
            color: '#fca5a5',
          }}>
            Firestore progress: could not read (security rules may block it, or no document exists yet)
          </div>
        </section>
      )}

      {showDeleteModal && <DeleteAccountModal onClose={() => setShowDeleteModal(false)} />}
    </div>
  );
};

export default Profile;
