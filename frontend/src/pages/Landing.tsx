import { Link } from 'react-router-dom';
import AppStoreButtons from '../components/AppStoreButtons';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing">
      <div className="landing-hero">
        <h1>
          Welcome to{' '}
          <span className="vyro-brand-text-glow">
            <span className="vyro-brand-text">Vyro</span>
          </span>
        </h1>
        <p className="hero-subtitle">
          The future of fitness and rewards. Be part of something big.
        </p>
        <p className="hero-description">
          We're building a platform where you can earn rewards for training and goals.
          Track your progress, complete challenges, and level up.
        </p>
      </div>

      <div className="features-section">
        <h2>
        Take your first step today!
        </h2>
        <div className="features-grid">
          <Link to="/challenges" className="feature-link">
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Challenges</h3>
              <p>Take on fitness challenges and earn rewards</p>
            </div>
          </Link>
          <Link to="/rewards" className="feature-link">
            <div className="feature-item">
              <div className="feature-icon">🎡</div>
              <h3>Daily Spin</h3>
              <p>Spin the wheel every day to win coins and bonus rewards</p>
            </div>
          </Link>
          <Link to="/minigames" className="feature-link">
            <div className="feature-item feature-item--minigames">
              <div className="feature-icon">🎮</div>
              <h3>Minigames</h3>
              <p>Quick daily games that earn you bonus coins — play up to 5 times a day</p>
            </div>
          </Link>
        </div>

        <Link to="/premium" className="feature-link feature-premium-strip">
          <div className="feature-premium-inner">
            <div className="feature-premium-left">
              <span className="feature-premium-badge">⚡ Premium</span>
              <p>No ads, 2× rewards, exclusive challenges — level up your Vyro experience.</p>
            </div>
            <span className="feature-premium-cta">Learn more →</span>
          </div>
        </Link>
        <div className="features-store-buttons">
          <AppStoreButtons size="lg" />
        </div>
      </div>
    </div>
  );
};

export default Landing;
