import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AppStoreButtons from '../components/AppStoreButtons';
import { getChallengeJoinLink } from '../config/appLinks';
import {
  showcaseChallenges,
  type ShowcaseChallenge,
} from '../data/showcaseChallenges';
import './Marketing.css';
import './ChallengesPreview.css';

interface ApiChallenge {
  _id: string;
  title: string;
  description: string;
  exerciseType: string;
  targetDistance?: number;
  targetDuration?: number;
  targetReps?: number;
  difficulty: string;
  reward: { type: string; value: unknown; description: string };
}

function mapApiChallenge(c: ApiChallenge): ShowcaseChallenge {
  const xp =
    c.reward.type === 'points' && typeof c.reward.value === 'number'
      ? c.reward.value
      : 250;
  const duration = c.targetDuration
    ? `${c.targetDuration} min goal`
    : c.targetDistance
      ? `${c.targetDistance} km`
      : c.targetReps
        ? `${c.targetReps} reps`
        : 'Flexible';

  return {
    id: c._id,
    title: c.title,
    description: c.description,
    exerciseType: c.exerciseType,
    difficulty: (['easy', 'medium', 'hard', 'elite'].includes(c.difficulty)
      ? c.difficulty
      : 'medium') as ShowcaseChallenge['difficulty'],
    durationLabel: duration,
    xpReward: xp,
    coinReward: Math.round(xp * 0.3),
    participants: 0,
    status: 'live',
  };
}

const CATEGORIES = [
  { key: 'all',     label: 'All'     },
  { key: 'Walking', label: 'Walking' },
  { key: 'Running', label: 'Running' },
  { key: 'Cycling', label: 'Cycling' },
  { key: 'Mixed',   label: 'Mixed'   },
];

const ChallengesPreview = () => {
  const [challenges, setChallenges] = useState<ShowcaseChallenge[]>(showcaseChallenges);
  const [usingLiveData, setUsingLiveData] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    axios
      .get<ApiChallenge[]>('/api/challenges')
      .then((res) => {
        if (res.data?.length) {
          setChallenges(res.data.map(mapApiChallenge));
          setUsingLiveData(true);
        }
      })
      .catch(() => {
        /* showcase fallback */
      });
  }, []);

  const filtered = activeCategory === 'all'
    ? challenges
    : challenges.filter(c => c.exerciseType === activeCategory);

  return (
    <>
    {createPortal(<div className="challenges-fixed-bg" aria-hidden="true" />, document.body)}
    <div className="marketing-page challenges-preview">
      <div className="marketing-inner">
        <header className="marketing-hero">
          <h1>Challenges that push you forward</h1>
          <p>
            Browse what&apos;s live in Vyro — run farther, lift heavier, stay
            consistent. Complete a challenge in the app to earn XP and coins.
          </p>
          <AppStoreButtons size="lg" />
        </header>

        <div className="challenges-category-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat.key}
              className={`challenges-cat-tab${activeCategory === cat.key ? ' challenges-cat-tab--active' : ''}`}
              onClick={() => setActiveCategory(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="challenges-preview-grid">
          {filtered.map((challenge) => (
            <article key={challenge.id} className="preview-challenge-card">
              <div className="preview-challenge-top">
                <span className={`preview-status preview-status--${challenge.status}`}>
                  {challenge.status === 'live' ? 'Live now' : challenge.startsIn ?? 'Upcoming'}
                </span>
                <span className={`preview-difficulty preview-difficulty--${challenge.difficulty}`}>
                  {challenge.difficulty}
                </span>
              </div>

              <h2>{challenge.title}</h2>
              <p className="preview-challenge-desc">{challenge.description}</p>

              <ul className="preview-challenge-meta">
                <li>
                  <span className="meta-label">Type</span>
                  <span>{challenge.exerciseType}</span>
                </li>
                <li>
                  <span className="meta-label">Duration</span>
                  <span>{challenge.durationLabel}</span>
                </li>
                <li>
                  <span className="meta-label">XP</span>
                  <span className="meta-xp">+{challenge.xpReward}</span>
                </li>
                <li>
                  <span className="meta-label">Coins</span>
                  <span className="meta-coins">+{challenge.coinReward}</span>
                </li>
                {!usingLiveData && challenge.participants > 0 && (
                  <li className="meta-wide">
                    <span className="meta-label">Athletes joined</span>
                    <span>{challenge.participants.toLocaleString('en-US')}</span>
                  </li>
                )}
              </ul>

              <a
                href={getChallengeJoinLink(challenge.id)}
                className="preview-join-btn"
              >
                Join this challenge
              </a>
              <p className="preview-join-hint">Opens in the Vyro app — download if you don&apos;t have it yet.</p>
            </article>
          ))}
        </div>

        <div className="marketing-cta-banner">
          <h2>Ready to compete?</h2>
          <p>Download Vyro, pick a challenge, and start earning today.</p>
          <AppStoreButtons size="lg" />
          <Link to="/register" className="marketing-btn marketing-btn-primary">
            Create account
          </Link>
          <Link to="/rewards" className="marketing-btn marketing-btn-secondary">
            How rewards work
          </Link>
        </div>
      </div>
    </div>
    </>
  );
};

export default ChallengesPreview;
