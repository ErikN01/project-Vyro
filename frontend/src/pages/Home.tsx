import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      <div className="hero">
        <h1>Get Rewarded for Your Fitness Journey</h1>
        <p className="subtitle">
          Complete challenges and follow progression plans to earn points, badges, and exclusive rewards!
        </p>
        {!user ? (
          <div className="cta-buttons">
            <Link to="/register" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-secondary">Login</Link>
          </div>
        ) : (
          <div className="cta-buttons">
            <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          </div>
        )}
      </div>

      <div className="features">
        <div className="feature-card">
          <div className="feature-icon">01</div>
          <h3>Challenges</h3>
          <p>Take on fitness challenges like running 10km and earn points, badges, and exclusive rewards!</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">02</div>
          <h3>Daily spin</h3>
          <p>Spin the wheel once a day to win coins and bonus rewards. Premium members spin free — others watch a short ad.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">03</div>
          <h3>Rewards</h3>
          <p>Earn points and badges as you complete challenges and reach your goals.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;

