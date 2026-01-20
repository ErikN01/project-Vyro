import { useState } from 'react';
import axios from 'axios';
import './Landing.css';

const Landing = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('/api/waitlist', {
        email,
        name: name || undefined,
        source: 'landing-page' // You can track different sources
      });

      setSuccess(true);
      setMessage(response.data.message || 'Successfully added to waitlist!');
      setEmail('');
      setName('');
    } catch (error: any) {
      setSuccess(false);
      setMessage(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing">
      <div className="landing-hero">
        <h1>Welcome to Vyro</h1>
        <p className="hero-subtitle">
          The future of fitness and rewards. Be part of something big.
        </p>
        <p className="hero-description">
          We're building a platform where you can earn rewards for training and goals. 
          Join the waitlist to get early access when we launch!
        </p>
      </div>

      <div className="waitlist-section">
        <div className="waitlist-card">
          <h2>Get Early Access</h2>
          <p>Join the waitlist and be one of the first to test Vyro</p>
          
          {message && (
            <div className={`waitlist-message ${success ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="waitlist-form">
            <div className="form-row">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                className="waitlist-input"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                required
                className="waitlist-input"
              />
              <button 
                type="submit" 
                className="waitlist-button"
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Join Waitlist'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="features-section">
        <h2>What's waiting for you in Vyro?</h2>
        <div className="features-grid">
          <div className="feature-item">
            <div className="feature-icon">🎯</div>
            <h3>Challenges</h3>
            <p>Take on fitness challenges and earn rewards</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">📈</div>
            <h3>Progression</h3>
            <p>Follow structured training and see your development</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🏆</div>
            <h3>Rewards</h3>
            <p>Earn gift cards, points and badges for your achievements</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;

