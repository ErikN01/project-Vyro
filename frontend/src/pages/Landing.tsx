import { Link } from 'react-router-dom';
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
          What&apos;s waiting for you in <span className="vyro-brand-text">Vyro</span>?
        </h2>
        <div className="features-grid">
          <Link to="/challenges" className="feature-link">
            <div className="feature-item">
              <div className="feature-icon">🎯</div>
              <h3>Challenges</h3>
              <p>Take on fitness challenges and earn rewards</p>
            </div>
          </Link>
          <Link to="/shop" className="feature-link">
            <div className="feature-item">
              <div className="feature-icon">🏆</div>
              <h3>Rewards</h3>
              <p>Earn gift cards, points and badges for your achievements</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;

