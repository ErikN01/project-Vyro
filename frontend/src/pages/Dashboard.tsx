import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

interface UserData {
  id: string;
  email: string;
  name: string;
  points: number;
  role?: string;
  activeChallenge?: any;
  activeProgressionPlan?: any;
  completedChallenges: any[];
}

const Dashboard = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  // Get user data from API
  const fetchUserData = async () => {
    try {
      const response = await axios.get('/api/users/me');
      setUserData(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <div className="points-display">
          <span className="points-label">Your Points:</span>
          <span className="points-value">{userData?.points || 0}</span>
        </div>
      </div>

      <div className="dashboard-content">
        {userData?.activeChallenge ? (
          <div className="active-item">
            <h2>Active Challenge</h2>
            <div className="card">
              <h3>{userData.activeChallenge.title}</h3>
              <p>{userData.activeChallenge.description}</p>
              <div className="challenge-details">
                {userData.activeChallenge.targetDistance && (
                  <p>Target: {userData.activeChallenge.targetDistance} km</p>
                )}
                {userData.activeChallenge.targetDuration && (
                  <p>Target: {userData.activeChallenge.targetDuration} minutes</p>
                )}
                <p className="reward">Reward: {userData.activeChallenge.reward.description}</p>
              </div>
              <Link to="/challenges" className="btn">View Challenge</Link>
            </div>
          </div>
        ) : userData?.activeProgressionPlan ? (
          <div className="active-item">
            <h2>Active Progression Plan</h2>
            <div className="card">
              <h3>{userData.activeProgressionPlan.name}</h3>
              <p>{userData.activeProgressionPlan.description}</p>
              <p>Duration: {userData.activeProgressionPlan.duration} weeks</p>
              <Link to="/progression" className="btn">View Plan</Link>
            </div>
          </div>
        ) : (
          <div className="no-active">
            <h2>Get Started</h2>
            <p>You don't have an active challenge.</p>
            <div className="action-buttons">
              <Link to="/challenges" className="btn btn-primary">Browse Challenges</Link>
            </div>
          </div>
        )}

        <div className="stats">
          <div className="stat-card">
            <h3>Completed Challenges</h3>
            <p className="stat-value">{userData?.completedChallenges.length || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

