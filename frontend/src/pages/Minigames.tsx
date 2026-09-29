import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Minigames.css';

const GAMES = [
  {
    id: 'reaction',
    emoji: '⚡',
    title: 'Reaction Tap',
    description: 'Wait for the screen to turn green, then tap as fast as you can. The quicker you react, the more coins you earn.',
    maxCoins: 50,
    path: '/minigames/reaction',
    color: '#22c55e',
  },
  {
    id: 'memory',
    emoji: '🧠',
    title: 'Memory Match',
    description: 'Flip cards to find matching pairs. Match all 6 pairs as fast as possible to maximise your coin reward.',
    maxCoins: 40,
    path: '/minigames/memory',
    color: '#a855f7',
  },
  {
    id: 'tap',
    emoji: '👆',
    title: 'Tap Rush',
    description: 'Tap as many times as you can in 5 seconds. More taps means more coins — how fast are you?',
    maxCoins: 30,
    path: '/minigames/tap',
    color: '#f59e0b',
  },
];

const PLAY_LIMIT = 5;

const todayKey = () => new Date().toDateString();

const getPlayCount = (gameId: string): number => {
  try {
    const raw = localStorage.getItem(`mg_plays_${gameId}`);
    if (!raw) return 0;
    const { date, count } = JSON.parse(raw);
    return date === todayKey() ? count : 0;
  } catch { return 0; }
};

const claimedToday = (gameId: string): boolean => {
  try {
    const stored = localStorage.getItem(`mg_claimed_${gameId}`);
    if (!stored) return false;
    return new Date(stored).toDateString() === todayKey();
  } catch {
    return false;
  }
};

const Minigames = () => {
  const { user } = useAuth();
  const [claimed, setClaimed] = useState<Record<string, boolean>>({});
  const [playCounts, setPlayCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    setClaimed(Object.fromEntries(GAMES.map(g => [g.id, claimedToday(g.id)])));
    setPlayCounts(Object.fromEntries(GAMES.map(g => [g.id, getPlayCount(g.id)])));
  }, []);

  return (
    <div className="minigames-page">
      <div className="minigames-hero">
        <h1>Minigames</h1>
        <p className="minigames-subtitle">
          Play daily games to earn bonus coins. One coin reward per game per day.
        </p>
      </div>

      <div className="minigames-grid">
        {GAMES.map(game => {
          const done = claimed[game.id];
          const plays = playCounts[game.id] ?? 0;
          const playsLeft = PLAY_LIMIT - plays;
          const maxedOut = playsLeft <= 0;
          return (
            <div
              key={game.id}
              className={`mg-card${maxedOut ? ' mg-card--done' : ''}`}
              style={{ '--game-color': game.color } as React.CSSProperties}
            >
              <div className="mg-card-emoji">{game.emoji}</div>
              <div className="mg-card-body">
                <h2 className="mg-card-title">{game.title}</h2>
                <p className="mg-card-desc">{game.description}</p>
                <div className="mg-card-footer">
                  <span className="mg-card-reward">Up to {game.maxCoins} coins</span>
                  {done && <span className="mg-card-badge">✓ Claimed</span>}
                </div>
                <div className="mg-card-plays">
                  {Array.from({ length: PLAY_LIMIT }, (_, i) => (
                    <span key={i} className={`mg-plays-dot${i < plays ? ' mg-plays-dot--used' : ''}`} />
                  ))}
                  <span className="mg-plays-label">
                    {maxedOut ? 'No plays left today' : `${playsLeft} play${playsLeft !== 1 ? 's' : ''} left`}
                  </span>
                </div>
              </div>
              <Link
                to={user ? game.path : '/register'}
                className={`btn ${maxedOut ? 'btn-secondary' : 'btn-primary'}`}
              >
                {maxedOut ? 'No plays left' : done ? 'Play again' : 'Play'}
              </Link>
            </div>
          );
        })}
      </div>

      {!user && (
        <p className="minigames-login-note">
          <Link to="/register">Create a free account</Link> or <Link to="/login">log in</Link> to earn coins.
        </p>
      )}
    </div>
  );
};

export default Minigames;
