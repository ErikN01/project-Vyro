import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import './GamePage.css';

type ClaimState = 'idle' | 'loading' | 'success' | 'error';

const GAME_ID = 'tap';
const PLAY_LIMIT = 5;
const DURATION = 5;
const COUNTDOWN_START = 3;

// ── Helpers ───────────────────────────────────────────────────────────────────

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

const coinsForTaps = (taps: number): number => {
  if (taps >= 40) return 30;
  if (taps <= 8) return 5;
  return Math.round(5 + ((taps - 8) / 32) * 25);
};

const ratingForTaps = (taps: number): string => {
  if (taps >= 40) return '🔥 Unreal speed!';
  if (taps >= 30) return '⚡ Super fast!';
  if (taps >= 20) return '👍 Nice tapping!';
  if (taps >= 12) return '😊 Keep it up!';
  return '💪 Train those fingers!';
};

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

const TapGame = () => {
  const { user } = useAuth();
  const [phase, setPhase] = useState<'idle' | 'countdown' | 'playing' | 'done'>('idle');
  const [countdown, setCountdown] = useState(COUNTDOWN_START);
  const [taps, setTaps] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [claimState, setClaimState] = useState<ClaimState>('idle');
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [hasClaimedToday] = useState(claimedToday);
  const [playCount, setPlayCount] = useState(() => getPlayCount(GAME_ID));
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tapsRef = useRef(0);

  const playsLeft = PLAY_LIMIT - playCount;

  const startTapping = () => {
    tapsRef.current = 0;
    setTaps(0);
    setTimeLeft(DURATION);
    setPhase('playing');

    let remaining = DURATION;
    timerRef.current = setInterval(() => {
      remaining -= 1;
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current!);
        setTaps(tapsRef.current);
        setPhase('done');
      }
    }, 1000);
  };

  const startGame = () => {
    if (playsLeft <= 0) return;
    if (timerRef.current) clearInterval(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);

    const newCount = incrementPlayCount(GAME_ID);
    setPlayCount(newCount);

    setClaimState('idle');
    setCountdown(COUNTDOWN_START);
    setPhase('countdown');

    let cd = COUNTDOWN_START;
    countdownRef.current = setInterval(() => {
      cd -= 1;
      setCountdown(cd);
      if (cd <= 0) {
        clearInterval(countdownRef.current!);
        startTapping();
      }
    }, 1000);
  };

  const handleTap = () => {
    if (phase !== 'playing') return;
    tapsRef.current += 1;
    setTaps(tapsRef.current);
  };

  const claimCoins = async () => {
    if (!user) return;
    setClaimState('loading');
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/minigames/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, gameId: GAME_ID, score: taps }),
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

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  const coins = coinsForTaps(taps);
  const currentPlaysLeft = PLAY_LIMIT - playCount;

  return (
    <div className="game-page">
      <div className="game-header">
        <Link to="/minigames" className="game-back">← Back to Minigames</Link>
        <h1>👆 Tap Rush</h1>
        <p>Tap as many times as you can in 5 seconds. Up to 30 coins per day.</p>
      </div>

      {phase === 'idle' && (
        <div className="game-start-screen">
          <div className="game-instructions">
            <h3>How to play</h3>
            <ul>
              <li><span>1.</span> Press <strong>Start</strong> — a 3-second countdown appears, then tap!</li>
              <li><span>2.</span> <strong>Tap the area</strong> as many times as you can before time runs out.</li>
              <li><span>3.</span> More taps = more coins. 40+ taps earns the maximum 30 coins.</li>
              <li><span>4.</span> Tip: use multiple fingers or rapid tapping for best results.</li>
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

      {phase === 'countdown' && (
        <div className="tap-countdown-screen">
          <p className="tap-countdown-label">Get ready!</p>
          <div className="tap-countdown-number">{countdown}</div>
        </div>
      )}

      {phase === 'playing' && (
        <div
          className="tap-arena"
          onClick={handleTap}
          onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && handleTap()}
          role="button"
          tabIndex={0}
          aria-label="Tap area"
        >
          <div className="tap-timer">{timeLeft}s</div>
          <div className="tap-count">{taps}</div>
          <p className="tap-hint">Tap!</p>
        </div>
      )}

      {phase === 'done' && (
        <div className="game-result">
          <h2>Time's up!</h2>
          <p className="game-result-taps">{taps} taps in {DURATION}s</p>
          <p className="game-result-rating">{ratingForTaps(taps)}</p>
          <p className="game-result-coins">+{coins} coins</p>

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
  );
};

export default TapGame;
