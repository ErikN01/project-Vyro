import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import './Landing.css';

const CHALLENGES = [
  { label: 'Daily Steps',   sub: '3,000 steps', diff: 'Easy',   xp: '+100 XP', coins: '+10' },
  { label: 'Run 2.5 km',    sub: 'Outdoor run',  diff: 'Medium', xp: '+220 XP', coins: '+22' },
  { label: 'Cycle 10 km',   sub: 'Any bike',     diff: 'Hard',   xp: '+500 XP', coins: '+50' },
  { label: 'Weekly Combo',  sub: '4 activities', diff: 'Elite',  xp: '+900 XP', coins: '+90' },
];

const LEADERBOARD = [
  { rank: 1, name: 'Sara K.',    xp: '24,320 XP' },
  { rank: 2, name: 'Marcus L.',  xp: '22,410 XP' },
  { rank: 3, name: 'Emma R.',    xp: '21,180 XP' },
  { rank: 4, name: 'Jonas H.',   xp: '20,450 XP' },
  { rank: 5, name: 'Mia T.',     xp: '19,820 XP' },
];

const DIFF_COLOR: Record<string, string> = {
  Easy: '#34d399', Medium: '#60a5fa', Hard: '#f97316', Elite: '#a78bfa',
};

const Landing = () => {
  return (
    <div className="landing">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="lp-hero">
        <div className="lp-hero-overlay" />
        <div className="lp-hero-inner">

          {/* Left column */}
          <div className="lp-hero-left">
            <div className="lp-hero-text">
              <h1>
                <span className="lp-h1-line">Turn fitness</span>
                <span className="lp-h1-line lp-h1-line2">into <span className="lp-accent">a game.</span></span>
              </h1>
              <p className="lp-hero-sub">
                Complete challenges. Earn XP. Collect coins.<br />
                Level up. Compete with others.
              </p>
              <AppStoreButtons size="lg" />
            </div>
            <div className="lp-hero-pills">
              <div className="lp-pill-item">
                <span className="lp-pill-icon">⚡</span>
                <span className="lp-pill-label">Track</span>
                <span className="lp-pill-sub">your activity</span>
              </div>
              <div className="lp-pill-item">
                <span className="lp-pill-icon">🎯</span>
                <span className="lp-pill-label">Complete</span>
                <span className="lp-pill-sub">challenges</span>
              </div>
              <div className="lp-pill-item">
                <span className="lp-pill-icon">🪙</span>
                <span className="lp-pill-label">Earn XP</span>
                <span className="lp-pill-sub">and coins</span>
              </div>
              <div className="lp-pill-item">
                <span className="lp-pill-icon">📈</span>
                <span className="lp-pill-label">Level up</span>
                <span className="lp-pill-sub">your avatar</span>
              </div>
              <div className="lp-pill-item">
                <span className="lp-pill-icon">🏆</span>
                <span className="lp-pill-label">Compete</span>
                <span className="lp-pill-sub">with others</span>
              </div>
            </div>
          </div>

          {/* Right column — phone mockup */}
          <div className="lp-hero-mockup">
            <img
              src="/images/vyroapppc.png"
              alt="Vyro app"
              className="lp-hero-mockup-img"
            />
          </div>

        </div>
      </section>

      {/* ── Bento grid ───────────────────────────────────────────────────── */}
      <section className="lp-bento">

        {/* Challenges */}
        <Link to="/challenges" className="lp-card lp-card--challenges">
          <p className="lp-card-overline">Challenges</p>
          <h2 className="lp-card-heading">Real activity.<br />Real progress.</h2>
          <p className="lp-card-body">
            Choose a challenge, get moving and earn XP and coins. From daily steps to weekly goals.
          </p>
          <ul className="lp-challenge-list">
            {CHALLENGES.map(c => (
              <li key={c.label} className="lp-challenge-item">
                <div className="lp-challenge-info">
                  <span className="lp-challenge-name">{c.label}</span>
                  <span className="lp-challenge-sub">{c.sub}</span>
                </div>
                <div className="lp-challenge-right">
                  <span className="lp-challenge-xp">{c.xp}</span>
                  <span className="lp-challenge-coins">
                    <img src="/images/vyro-coin.png" alt="coins" className="lp-coin-icon" />{c.coins}
                  </span>
                  <span
                    className="lp-challenge-diff"
                    style={{ color: DIFF_COLOR[c.diff] }}
                  >{c.diff}</span>
                </div>
              </li>
            ))}
          </ul>
          <span className="lp-card-cta">View all challenges →</span>
        </Link>

        {/* Leaderboard — uses vyropicture.png */}
        <Link
          to="/leaderboard"
          className="lp-card lp-card--leaderboard"
          style={{ backgroundImage: "url('/images/vyropicture.png')" }}
        >
          <div className="lp-card-photo-overlay" />
          <div className="lp-card-photo-content">
            <p className="lp-card-overline">Global Leaderboard</p>
            <h2 className="lp-card-heading">Compete with a<br />global community.</h2>
            <p className="lp-card-body">
              Climb the rankings, earn seasonal rewards and see how you compare.
            </p>
            <div className="lp-leaderboard-preview">
              {LEADERBOARD.map(e => (
                <div key={e.rank} className="lp-lb-row">
                  <span className="lp-lb-rank">{e.rank}</span>
                  <span className="lp-lb-name">{e.name}</span>
                  <span className="lp-lb-xp">{e.xp}</span>
                </div>
              ))}
            </div>
            <span className="lp-card-cta">View full leaderboard →</span>
          </div>
        </Link>

        {/* Minigames */}
        <Link to="/minigames" className="lp-card lp-card--minigames">
          <p className="lp-card-overline">Daily Minigames</p>
          <h2 className="lp-card-heading">Earn coins.<br />Every day.</h2>
          <p className="lp-card-body">
            Play quick games for bonus coins — up to 5 rounds each day.
          </p>
          <div className="lp-mini-list">
            <div className="lp-mini-item">
              <span className="lp-mini-icon">⚡</span>
              <div>
                <p className="lp-mini-name">Reaction Tap</p>
                <p className="lp-mini-reward">Up to 50 coins</p>
              </div>
            </div>
            <div className="lp-mini-item">
              <span className="lp-mini-icon">🧠</span>
              <div>
                <p className="lp-mini-name">Memory Match</p>
                <p className="lp-mini-reward">Up to 40 coins</p>
              </div>
            </div>
            <div className="lp-mini-item">
              <span className="lp-mini-icon">👆</span>
              <div>
                <p className="lp-mini-name">Tap Rush</p>
                <p className="lp-mini-reward">Up to 30 coins</p>
              </div>
            </div>
          </div>
          <span className="lp-card-cta">Play now →</span>
        </Link>

        {/* Premium */}
        <Link to="/premium" className="lp-card lp-card--premium">
          <p className="lp-card-overline">Vyro Premium</p>
          <h2 className="lp-card-heading">More rewards.<br />More to explore.</h2>
          <p className="lp-card-body">
            Get 2× rewards, exclusive challenges, a free daily spin and unique cosmetics.
          </p>
          <ul className="lp-premium-list">
            <li>✓ No ads</li>
            <li>✓ 2× coin rewards</li>
            <li>✓ Exclusive challenges</li>
            <li>✓ Free daily spin</li>
            <li>✓ Exclusive cosmetics</li>
          </ul>
          <span className="lp-card-cta">See Premium →</span>
        </Link>

      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="lp-how">
        <div className="lp-how-inner">
          <p className="lp-how-overline">See it in action</p>
          <h2 className="lp-how-heading">How Vyro works</h2>
          <p className="lp-how-sub">
            Track your workouts, complete challenges, earn XP and coins — all inside the app.
          </p>
          <div className="lp-how-video-wrap">
            <video
              className="lp-how-video"
              src="/videos/Vyro-HowItWorks.mp4"
              controls
              playsInline
              preload="metadata"
            />
          </div>
        </div>
      </section>

      {/* ── Join CTA — uses vyropicture2.png ─────────────────────────────── */}
      <section
        className="lp-join"
        style={{ backgroundImage: "url('/images/vyropicture2.png')" }}
      >
        <div className="lp-join-overlay" />
        <div className="lp-join-content">
          <h2>Join the Vyro community.</h2>
          <p>Start your journey today and turn your fitness into a game.</p>
          <AppStoreButtons size="lg" />
        </div>
      </section>

    </div>
  );
};

export default Landing;
