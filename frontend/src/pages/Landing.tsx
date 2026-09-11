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
              <h3>Daily spin</h3>
              <p>Spin the wheel every day to win coins and bonus rewards</p>
            </div>
          </Link>
          <Link to="/premium" className="feature-link">
            <div className="feature-item feature-item--premium">
              <div className="feature-icon">⚡</div>
              <h3>Premium</h3>
              <p>No ads, 2× rewards and exclusive challenges</p>
            </div>
          </Link>
        </div>
        <div className="features-store-buttons">
          <AppStoreButtons size="lg" />
        </div>
      </div>
    </div>
  );
};

export default Landing;
