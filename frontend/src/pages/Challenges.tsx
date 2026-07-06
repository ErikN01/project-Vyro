import { useEffect, useState } from 'react';
import axios from 'axios';
import './Challenges.css';
import { getCachedChallenges } from '../lib/preload';

interface Challenge {
  _id: string;
  title: string;
  description: string;
  exerciseType: string;
  targetDistance?: number;
  targetDuration?: number;
  targetReps?: number;
  reward: {
    type: string;
    value: string | number;
    description: string;
  };
  difficulty: string;
}

const Challenges = () => {
  const [challenges, setChallenges] = useState<Challenge[]>(() => getCachedChallenges() ?? []);
  const [loading, setLoading] = useState(() => getCachedChallenges() === null);
  const [message, setMessage] = useState('');
  const [slowLoad, setSlowLoad] = useState(false);

  useEffect(() => {
    if (getCachedChallenges()) { setLoading(false); return; }
    fetchChallenges();
    const t = setTimeout(() => setSlowLoad(true), 6000);
    return () => clearTimeout(t);
  }, []);

  // Get all challenges from API
  const fetchChallenges = async () => {
    try {
      const response = await axios.get('/api/challenges');
      setChallenges(response.data);
    } catch (error) {
      console.error('Error fetching challenges:', error);
    } finally {
      setLoading(false);
    }
  };

  // Join a challenge
  const joinChallenge = async (challengeId: string) => {
    try {
      await axios.post(`/api/challenges/${challengeId}/join`);
      setMessage('Challenge joined successfully!');
      setTimeout(() => setMessage(''), 3000);
      // Redirect to dashboard after joining
      window.location.href = '/dashboard';
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to join challenge');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        {slowLoad ? 'Fetching challenges from the app...' : 'Loading challenges…'}
      </div>
    );
  }

  return (
    <div className="challenges-page">
      <h1>Available Challenges</h1>
      <p className="page-subtitle">Complete challenges to earn rewards!</p>
      
      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="challenges-grid">
        {challenges.length === 0 ? (
          <p className="no-challenges">No challenges available at the moment.</p>
        ) : (
          challenges.map((challenge) => (
            <div key={challenge._id} className="challenge-card">
              <div className="challenge-header">
                <h3>{challenge.title}</h3>
                <span className={`difficulty-badge ${challenge.difficulty}`}>
                  {challenge.difficulty}
                </span>
              </div>
              <p className="challenge-description">{challenge.description}</p>
              
              <div className="challenge-targets">
                {challenge.targetDistance && (
                  <div className="target-item">
                    <span className="target-label">Distance:</span>
                    <span className="target-value">{challenge.targetDistance} km</span>
                  </div>
                )}
                {challenge.targetDuration && (
                  <div className="target-item">
                    <span className="target-label">Duration:</span>
                    <span className="target-value">{challenge.targetDuration} min</span>
                  </div>
                )}
                {challenge.targetReps && (
                  <div className="target-item">
                    <span className="target-label">Reps:</span>
                    <span className="target-value">{challenge.targetReps}</span>
                  </div>
                )}
              </div>

              <div className="reward-section">
                <span className="reward-label">Reward:</span>
                <span className="reward-value">{challenge.reward.description}</span>
              </div>

              <button
                onClick={() => joinChallenge(challenge._id)}
                className="join-btn"
              >
                Join Challenge
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Challenges;




