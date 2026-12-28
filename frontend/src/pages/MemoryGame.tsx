import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import './GamePage.css';

type Phase = 'idle' | 'preview' | 'playing' | 'done';
type ClaimState = 'idle' | 'loading' | 'success' | 'error';

const GAME_ID = 'memory';
const PLAY_LIMIT = 5;
const PREVIEW_SECONDS = 5;
const PEEK_DURATION_MS = 5000;
const PEEK_COIN_PENALTY = 7; // coins deducted per peek
const CARD_LABELS = ['Run', 'Bike', 'Lift', 'Stretch', 'Yoga', 'Swim'];

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const makeCards = (visible: boolean): Card[] =>
  shuffle([...CARD_LABELS, ...CARD_LABELS].map((symbol, i) => ({
    id: i,
    symbol,
    flipped: visible,
    matched: false,
  })));

const coinsForSeconds = (secs: number): number => {
  if (secs <= 15) return 40;
  if (secs >= 90) return 10;
  return Math.round(40 - ((secs - 15) / 75) * 30);
};

const coinsForGame = (secs: number, peeks: number): number =>
  Math.max(5, coinsForSeconds(secs) - peeks * PEEK_COIN_PENALTY);

const ratingForSeconds = (secs: number): string => {
  if (secs <= 15) return 'Incredible memory!';
  if (secs <= 25) return 'Very fast!';
  if (secs <= 40) return 'Nice work!';
  if (secs <= 60) return 'Good effort!';
  return 'Keep training!';
};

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

const MemoryGame = () => {
  const { user } = useAuth();
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [previewCountdown, setPreviewCountdown] = useState(PREVIEW_SECONDS);
  const [locked, setLocked] = useState(false);
  const [peeks, setPeeks] = useState(0);
  const [isPeeking, setIsPeeking] = useState(false);
  const [claimState, setClaimState] = useState<ClaimState>('idle');
  const [coinsAwarded, setCoinsAwarded] = useState(0);
  const [hasClaimedToday] = useState(claimedToday);
  const [playCount, setPlayCount] = useState(() => getPlayCount(GAME_ID));
  const gameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const peekTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secondsRef = useRef(0);
  const prePeekFlippedRef = useRef<number[]>([]);

  const clearTimers = () => {
    if (gameTimerRef.current) clearInterval(gameTimerRef.current);
    if (previewTimerRef.current) clearInterval(previewTimerRef.current);
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
  };

  const startGame = () => {
    if ((PLAY_LIMIT - playCount) <= 0) return;
    clearTimers();

    const newCount = incrementPlayCount(GAME_ID);
    setPlayCount(newCount);

    setCards(makeCards(true));
    setFlippedIds([]);
    setMatches(0);
    setSeconds(0);
    secondsRef.current = 0;
    setLocked(true);
    setClaimState('idle');
    setPeeks(0);
    setIsPeeking(false);
    setPreviewCountdown(PREVIEW_SECONDS);
    setPhase('preview');

    let remaining = PREVIEW_SECONDS;
    previewTimerRef.current = setInterval(() => {
      remaining -= 1;
      setPreviewCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(previewTimerRef.current!);
        setCards(c => c.map(card => ({ ...card, flipped: false })));
        setLocked(false);
        setPhase('playing');
        gameTimerRef.current = setInterval(() => {
          secondsRef.current += 1;
          setSeconds(secondsRef.current);
        }, 1000);
      }
    }, 1000);
  };

  const handlePeek = () => {
    if (phase !== 'playing' || isPeeking || locked) return;

    // Save which cards the user had already flipped
    prePeekFlippedRef.current = [...flippedIds];

    setPeeks(p => p + 1);
    setIsPeeking(true);
    setLocked(true);

    // Reveal all unmatched cards
    setCards(c => c.map(card => card.matched ? card : { ...card, flipped: true }));

    peekTimerRef.current = setTimeout(() => {
      const savedFlipped = prePeekFlippedRef.current;
      // Flip back everything except matched cards and the user's pre-peek flip(s)
      setCards(c => c.map((card, i) =>
        card.matched || savedFlipped.includes(i)
          ? card
          : { ...card, flipped: false }
      ));
      setIsPeeking(false);
      setLocked(false);
    }, PEEK_DURATION_MS);
  };

  const flipCard = (idx: number) => {
    if (phase !== 'playing' || locked || cards[idx].flipped || cards[idx].matched || flippedIds.length >= 2) return;

    const updated = cards.map((c, i) => i === idx ? { ...c, flipped: true } : c);
    setCards(updated);
    const newFlipped = [...flippedIds, idx];
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setLocked(true);
      const [a, b] = newFlipped;
      if (updated[a].symbol === updated[b].symbol) {
        const withMatch = updated.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c
        );
        setCards(withMatch);
        setFlippedIds([]);
        setLocked(false);
        const newMatches = matches + 1;
        setMatches(newMatches);
        if (newMatches === CARD_LABELS.length) {
          clearInterval(gameTimerRef.current!);
          setPhase('done');
        }
      } else {
        setTimeout(() => {
          setCards(c => c.map((card, i) =>
            i === a || i === b ? { ...card, flipped: false } : card
          ));
          setFlippedIds([]);
          setLocked(false);
        }, 850);
      }
    }
  };

  const claimCoins = async () => {
    if (!user) return;
    setClaimState('loading');
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const res = await fetch('/api/minigames/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, gameId: GAME_ID, score: seconds, peeks }),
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

  useEffect(() => () => clearTimers(), []);

  const matchedSymbols = new Set(cards.filter(c => c.matched).map(c => c.symbol));
  const coins = coinsForGame(seconds, peeks);
  const currentPlaysLeft = PLAY_LIMIT - playCount;

  return (
    <div className="game-page">
      <div className="game-header">
        <Link to="/minigames" className="game-back">← Back to Minigames</Link>
        <h1>Memory Match</h1>
        <p>Memorize the cards, then match all 6 pairs. Up to 40 coins per day.</p>
      </div>

      {/* ── Idle / start screen ── */}
      {phase === 'idle' && (
        <div className="game-start-screen">
          <div className="game-instructions">
            <h3>How to play</h3>
            <ul>
              <li><span>1.</span> Cards are shown face-up for <strong>5 seconds</strong> — memorize them!</li>
              <li><span>2.</span> Find all <strong>6 matching pairs</strong> by flipping two cards at a time.</li>
              <li><span>3.</span> Use <strong>Peek</strong> during the game to reveal all cards temporarily — but each peek costs <strong>{PEEK_COIN_PENALTY} coins</strong>.</li>
              <li><span>4.</span> Finish faster = more coins (up to 40).</li>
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
                Start Game
              </button>
            </>
          ) : (
            <p className="game-no-plays">No plays remaining today — come back tomorrow!</p>
          )}
        </div>
      )}

      {/* ── Preview banner ── */}
      {phase === 'preview' && (
        <div className="memory-preview-banner">
          <p className="memory-preview-label">Memorize the cards!</p>
          <div className="memory-preview-countdown">{previewCountdown}</div>
        </div>
      )}

      {/* ── Main game layout: legend + grid ── */}
      {(phase === 'preview' || phase === 'playing' || phase === 'done') && (
        <div className="memory-game-layout">

          {/* Symbol legend */}
          <div className="memory-legend">
            <p className="memory-legend-title">Pairs</p>
            {CARD_LABELS.map(symbol => {
              const isMatched = matchedSymbols.has(symbol);
              return (
                <div
                  key={symbol}
                  className={`memory-legend-item${isMatched ? ' memory-legend-item--matched' : ''}`}
                >
                  <span className="memory-legend-symbol">{symbol}</span>
                  {isMatched
                    ? <span className="memory-legend-check">✓</span>
                    : <span className="memory-legend-placeholder" />
                  }
                </div>
              );
            })}
          </div>

          {/* Grid + controls */}
          <div className="memory-game-area">
            {phase === 'playing' && (
              <div className="memory-stats">
                <span>{seconds}s</span>
                <span>✓ {matches} / {CARD_LABELS.length}</span>
                <span className="memory-stats-coins">~{coins} coins</span>
              </div>
            )}
            {phase === 'done' && (
              <div className="memory-stats">
                <span>{seconds}s</span>
                <span>✓ {CARD_LABELS.length} / {CARD_LABELS.length}</span>
              </div>
            )}

            <div className={`memory-grid${isPeeking ? ' memory-grid--peeking' : ''}`}>
              {cards.map((card, idx) => (
                <div
                  key={card.id}
                  className={[
                    'memory-card',
                    (card.flipped || card.matched) ? 'memory-card--flipped' : '',
                    card.matched ? 'memory-card--matched' : '',
                    phase === 'preview' ? 'memory-card--preview' : '',
                    isPeeking && !card.matched ? 'memory-card--peeking' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => flipCard(idx)}
                  role="button"
                  tabIndex={0}
                  aria-label={card.flipped || card.matched ? card.symbol : 'Hidden card'}
                  onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && flipCard(idx)}
                >
                  <div className="memory-card-inner">
                    <div className="memory-card-back">?</div>
                    <div className="memory-card-front">{card.symbol}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Peek button */}
            {phase === 'playing' && (
              <div className="memory-peek-area">
                <button
                  className="btn btn-secondary memory-peek-btn"
                  onClick={handlePeek}
                  disabled={isPeeking || locked}
                >
                  {isPeeking ? 'Peeking...' : 'Peek'}
                </button>
                {peeks > 0 && (
                  <span className="memory-peek-penalty">
                    −{peeks * PEEK_COIN_PENALTY} coins ({peeks} peek{peeks !== 1 ? 's' : ''})
                  </span>
                )}
                {peeks === 0 && (
                  <span className="memory-peek-hint">−{PEEK_COIN_PENALTY} coins per use</span>
                )}
              </div>
            )}

            {/* Done result */}
            {phase === 'done' && (
              <div className="game-result">
                <h2>All matched!</h2>
                <p className="game-result-time">
                  Time: {seconds}s{peeks > 0 ? ` · ${peeks} peek${peeks !== 1 ? 's' : ''}` : ''}
                </p>
                <p className="game-result-rating">{ratingForSeconds(seconds)}</p>
                <p className="game-result-coins">+{coins} coins</p>
                {peeks > 0 && (
                  <p className="memory-peek-penalty-note">
                    (−{peeks * PEEK_COIN_PENALTY} coin{peeks * PEEK_COIN_PENALTY !== 1 ? 's' : ''} peek penalty applied)
                  </p>
                )}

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
                    <button className="btn btn-primary" onClick={startGame}>Play again</button>
                  )}
                  <button className="btn btn-secondary" onClick={() => setPhase('idle')}>Back</button>
                </div>
                <PlayDots used={playCount} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryGame;
