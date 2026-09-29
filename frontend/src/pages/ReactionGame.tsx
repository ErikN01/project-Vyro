import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import './GamePage.css';

type Phase = 'idle' | 'waiting' | 'ready' | 'early' | 'done';
type ClaimState = 'idle' | 'loading' | 'success' | 'error';

const GAME_ID = 'reaction';
const PLAY_LIMIT = 5;

// ── localStorage helpers ──────────────────────────────────────────────────────

const todayKey = () => new Date().toDateString();

const getPlayCount = (id: string): number => {
  try {
    const raw = localStorage.getItem(`mg_plays_${id}`);
    if (!raw) return 0;
    const { date, count } = JSON.parse(raw);
    return date === todayKey() ? count : 0;
  } catch { return 0; }
};

const incrementPlayCount = (id: string): number => {
  try {
    const next = getPlayCount(id) + 1;
    localStorage.setItem(`mg_plays_${id}`, JSON.stringify({ date: todayKey(), count: next }));
    return next;
  } catch { return 0; }
};

const claimedToday = (): boolean => {
  try {
    const s = localStorage.getItem(`mg_claimed_${GAME_ID}`);
    return !!s && new Date(s).toDateString() === todayKey();
  } catch { return false; }
};

const markClaimed = () => {
  try { localStorage.setItem(`mg_claimed_${GAME_ID}`, new Date().toISOString()); } catch { /* noop */ }
};

// ── Coin / rating helpers ─────────────────────────────────────────────────────

const coinsForMs = (ms: number): number => {
  if (ms <= 150) return 50;
  if (ms >= 1000) return 5;
  return Math.round(50 - ((ms - 150) / 850) * 45);
};

const ratingForMs = (ms: number): string => {
  if (ms < 200) return '🔥 Insane!';
  if (ms < 280) return '⚡ Lightning fast!';
  if (ms < 400) return '👍 Nice reaction!';
  if (ms < 600) return '😊 Not bad!';
  return '🐢 Keep practicing!';
};

// ── Play-count dots UI ────────────────────────────────────────────────────────

const PlayDots = ({ used }: { used: number }) => (
  <div className="game-plays-info">
    <div className="game-plays-dots">
      {Array.from({ length: PLAY_LIMIT }, (_, i) => (
        <div key={i} className={`game-plays-dot${i < used ? ' game-plays-dot--used' : ''}`} />
      ))}
    </div>
    <span>{PLAY_LIMIT - used} play{PLAY_LIMIT - used !== 1 ? 's' : ''} left today</span>
  </div>
);

// ── Component ─────────────────────────────────────────────────────────────────

const ReactionGame = () => {
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('idle');
  const [ms, setMs] = useState<number | null>(null);
  const [claimState, setClaimState] = useState<ClaimState>('idle');
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [hasClaimedToday] = useState(claimedToday);
  const [playCount, setPlayCount] = useState(() => getPlayCount(GAME_ID));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startRef = useRef(0);

  const playsLeft = PLAY_LIMIT - playCount;

  const startGame = () => {
    if (playsLeft <= 0) return;
    const newCount = incrementPlayCount(GAME_ID);
    setPlayCount(newCount);

    if (timerRef.current) clearTimeout(timerRef.current);
    setPhase('waiting');
    setMs(null);
    setClaimState('idle');
    const delay = 1500 + Math.random() * 3500;
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase('ready');
    }, delay);
  };

  const handleAreaClick = () => {
    if (phase === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase('early');
    } else if (phase === 'ready') {
      const elapsed = Math.round(performance.now() - startRef.current);
      setMs(elapsed);
      setPhase('done');
    }
  };

  const claimCoins = async () => {
    if (!user || ms === null) return;
    setClaimState('loading');
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/minigames/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, gameId: GAME_ID, score: ms }),
      });
      const data = await res.json();
      if (res.ok) {
        markClaimed();
        setCoinsAwarded(data.coinsAwarded);
        setClaimState('success');
      } else {
        setClaimState('error');
      }
    } catch {
      setClaimState('error');
    }
  };

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const coins = ms !== null ? coinsForMs(ms) : 0;
  const currentPlaysLeft = PLAY_LIMIT - playCount;

  return (
    <div className="game-page">
      <div className="game-header">
        <Link to="/minigames" className="game-back">← Back to Minigames</Link>
        <h1>⚡ Reaction Tap</h1>
        <p>Tap the moment the screen turns green. Up to 50 coins per day.</p>
      </div>

      {phase === 'idle' && (
        <div className="game-start-screen">
          <div className="game-instructions">
            <h3>How to play</h3>
            <ul>
              <li><span>1.</span> Click <strong>Start</strong> and wait — the screen will go dark red.</li>
              <li><span>2.</span> The moment it turns <strong>green</strong>, tap as fast as you can.</li>
              <li><span>3.</span> Tapping too early resets the round.</li>
              <li><span>4.</span> Faster reaction = more coins (up to 50).</li>
              <li><span>5.</span> Claim your coins once per day, 5 plays per day.</li>
            </ul>
          </div>

          {currentPlaysLeft > 0 ? (
            <>
              <PlayDots used={playCount} />
              {hasClaimedToday && (
                <p className="game-practice-note">Coins already claimed today — practice mode.</p>
              )}
              <button className="btn btn-primary btn-lg" onClick={startGame}>
                Start
              </button>
            </>
          ) : (
            <p className="game-no-plays">No plays remaining today — come back tomorrow!</p>
          )}
        </div>
      )}

      <div
        className={`reaction-arena reaction-${phase}`}
        style={{ display: phase === 'idle' ? 'none' : undefined }}
        onClick={handleAreaClick}
        onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && handleAreaClick()}
        role="button"
        tabIndex={0}
        aria-label="Reaction area — tap when green"
      >
        {phase === 'waiting' && <p className="reaction-msg">Wait...</p>}
        {phase === 'ready' && <p className="reaction-go">TAP!</p>}

        {phase === 'early' && (
          <div className="reaction-content">
            <p className="reaction-early-msg">Too early! 🚨</p>
            {currentPlaysLeft > 0 ? (
              <button
                className="btn btn-primary"
                onClick={e => { e.stopPropagation(); startGame(); }}
              >
                Try again
              </button>
            ) : (
              <p className="game-no-plays">No plays remaining today.</p>
            )}
            <button
              className="btn btn-secondary"
              onClick={e => { e.stopPropagation(); setPhase('idle'); }}
            >
              Back
            </button>
          </div>
        )}

        {phase === 'done' && ms !== null && (
          <div className="reaction-content" onClick={e => e.stopPropagation()}>
            <p className="reaction-time">{ms} ms</p>
            <p className="reaction-rating">{ratingForMs(ms)}</p>
            <p className="reaction-coins-label">+{coins} coins</p>

            {!hasClaimedToday && claimState === 'idle' && (
              <button className="btn btn-primary" onClick={claimCoins}>
                Claim {coins} coins
              </button>
            )}
            {claimState === 'loading' && <p className="game-status">Claiming...</p>}
            {claimState === 'success' && (
              <p className="game-status game-success">✓ +{coinsAwarded} coins credited!</p>
            )}
            {claimState === 'error' && (
              <p className="game-status game-error">Could not claim — try again later.</p>
            )}
            {(hasClaimedToday || claimState === 'success') && claimState !== 'loading' && claimState !== 'error' && (
              <p className="game-practice-note">Coins already claimed today.</p>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
              {currentPlaysLeft > 0 && (
                <button className="btn btn-primary" onClick={startGame}>
                  Play again
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setPhase('idle')}>
                Back
              </button>
            </div>
            <PlayDots used={playCount} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReactionGame;
