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
  xp?: number;
  level?: number;
  role?: string;
  activeChallenge?: { id?: string; _id?: string; title: string; description: string; exerciseType: string; targetDistance?: number; targetDuration?: number; targetReps?: number; reward?: { description: string } };
  activeProgressionPlan?: { id?: string; _id?: string; name: string; description: string; duration: number; exerciseType: string };
  completedChallenges: any[];
}

const Dashboard = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [progressMessage, setProgressMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [progressLoading, setProgressLoading] = useState(false);
  const [progressForm, setProgressForm] = useState({ exerciseType: '', distance: '', duration: '', reps: '', notes: '' });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get('/api/users/me');
      setUserData(response.data);
    } catch {
      // API unavailable — show dashboard with Firebase user data
    } finally {
      setLoading(false);
    }
  };

  const submitChallengeProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    const challenge = userData?.activeChallenge;
    const id = challenge?.id ?? challenge?._id;
    if (!id) return;
    setProgressLoading(true);
    setProgressMessage(null);
    try {
      await axios.post(`/api/challenges/${id}/progress`, {
        exerciseType: progressForm.exerciseType || challenge?.exerciseType || 'running',
        distance: progressForm.distance ? parseFloat(progressForm.distance) : undefined,
        duration: progressForm.duration ? parseInt(progressForm.duration, 10) : undefined,
        reps: progressForm.reps ? parseInt(progressForm.reps, 10) : undefined,
        notes: progressForm.notes || undefined,
      });
      setProgressMessage({ type: 'success', text: 'Progress recorded! Check if you completed the challenge.' });
      setProgressForm({ exerciseType: '', distance: '', duration: '', reps: '', notes: '' });
      fetchUserData();
    } catch (err: any) {
      setProgressMessage({ type: 'error', text: err.response?.data?.message || 'Failed to submit progress' });
    } finally {
      setProgressLoading(false);
    }
  };

  const submitProgressionProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    const plan = userData?.activeProgressionPlan;
    const id = plan?.id ?? plan?._id;
    if (!id) return;
    setProgressLoading(true);
    setProgressMessage(null);
    try {
      await axios.post(`/api/progression/${id}/progress`, {
        exerciseType: progressForm.exerciseType || plan?.exerciseType || 'running',
        distance: progressForm.distance ? parseFloat(progressForm.distance) : undefined,
        duration: progressForm.duration ? parseInt(progressForm.duration, 10) : undefined,
        reps: progressForm.reps ? parseInt(progressForm.reps, 10) : undefined,
        notes: progressForm.notes || undefined,
      });
      setProgressMessage({ type: 'success', text: 'Progress recorded!' });
      setProgressForm({ exerciseType: '', distance: '', duration: '', reps: '', notes: '' });
      fetchUserData();
    } catch (err: any) {
      setProgressMessage({ type: 'error', text: err.response?.data?.message || 'Failed to submit progress' });
    } finally {
      setProgressLoading(false);
    }
  };

  return (
    <div className="dashboard">
      {loading && <div className="loading">Loading...</div>}
      {!loading && (<div className="dashboard-inner">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.username || user?.name}!</h1>
        <div className="points-display">
          <img src="/images/vyro-coin.png" alt="Vyro coin" className="points-coin-icon" />
          <span className="points-value">{(user?.points || 0).toLocaleString('en-US')}</span>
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
                {userData.activeChallenge.targetDistance != null && (
                  <p>Target: {userData.activeChallenge.targetDistance} km</p>
                )}
                {userData.activeChallenge.targetDuration != null && (
                  <p>Target: {userData.activeChallenge.targetDuration} minutes</p>
                )}
                {userData.activeChallenge.targetReps != null && (
                  <p>Target: {userData.activeChallenge.targetReps} reps</p>
                )}
                {userData.activeChallenge.reward?.description && (
                  <p className="reward">Reward: {userData.activeChallenge.reward.description}</p>
                )}
              </div>
              <Link to="/app/challenges" className="btn">View Challenge</Link>
              <div className="log-progress-section">
                <h3 className="log-progress-title">Log progress</h3>
                {progressMessage && (
                  <div className={`log-progress-message ${progressMessage.type}`}>{progressMessage.text}</div>
                )}
                <form onSubmit={submitChallengeProgress} className="log-progress-form">
                  <div className="form-row">
                    <label>Exercise type</label>
                    <input
                      type="text"
                      value={progressForm.exerciseType || userData.activeChallenge.exerciseType || ''}
                      onChange={(e) => setProgressForm((f) => ({ ...f, exerciseType: e.target.value }))}
                      placeholder="e.g. running"
                      required
                    />
                  </div>
                  {userData.activeChallenge.targetDistance != null && (
                    <div className="form-row">
                      <label>Distance (km)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={progressForm.distance}
                        onChange={(e) => setProgressForm((f) => ({ ...f, distance: e.target.value }))}
                        placeholder="0"
                      />
                    </div>
                  )}
                  {userData.activeChallenge.targetDuration != null && (
                    <div className="form-row">
                      <label>Duration (min)</label>
                      <input
                        type="number"
                        value={progressForm.duration}
                        onChange={(e) => setProgressForm((f) => ({ ...f, duration: e.target.value }))}
                        placeholder="0"
                      />
                    </div>
                  )}
                  {userData.activeChallenge.targetReps != null && (
                    <div className="form-row">
                      <label>Reps</label>
                      <input
                        type="number"
                        value={progressForm.reps}
                        onChange={(e) => setProgressForm((f) => ({ ...f, reps: e.target.value }))}
                        placeholder="0"
                      />
                    </div>
                  )}
                  <div className="form-row">
                    <label>Notes (optional)</label>
                    <input
                      type="text"
                      value={progressForm.notes}
                      onChange={(e) => setProgressForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Optional"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={progressLoading}>
                    {progressLoading ? 'Submitting...' : 'Submit progress'}
                  </button>
                </form>
              </div>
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
              <div className="log-progress-section">
                <h3 className="log-progress-title">Log progress</h3>
                {progressMessage && (
                  <div className={`log-progress-message ${progressMessage.type}`}>{progressMessage.text}</div>
                )}
                {(() => {
                  const et = (progressForm.exerciseType || userData.activeProgressionPlan.exerciseType || '').toLowerCase();
                  const isRepBased = ['strength', 'weight', 'gym', 'bodyweight'].some(k => et.includes(k));
                  const showDistance = !isRepBased;
                  return (
                    <form onSubmit={submitProgressionProgress} className="log-progress-form">
                      <div className="form-row">
                        <label>Exercise type</label>
                        <input
                          type="text"
                          value={progressForm.exerciseType || userData.activeProgressionPlan.exerciseType || ''}
                          onChange={(e) => setProgressForm((f) => ({ ...f, exerciseType: e.target.value }))}
                          placeholder="e.g. running"
                          required
                        />
                      </div>
                      {showDistance && (
                        <div className="form-row">
                          <label>Distance (km)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={progressForm.distance}
                            onChange={(e) => setProgressForm((f) => ({ ...f, distance: e.target.value }))}
                            placeholder="0"
                          />
                        </div>
                      )}
                      <div className="form-row">
                        <label>Duration (min)</label>
                        <input
                          type="number"
                          value={progressForm.duration}
                          onChange={(e) => setProgressForm((f) => ({ ...f, duration: e.target.value }))}
                          placeholder="0"
                        />
                      </div>
                      {isRepBased && (
                        <div className="form-row">
                          <label>Reps</label>
                          <input
                            type="number"
                            value={progressForm.reps}
                            onChange={(e) => setProgressForm((f) => ({ ...f, reps: e.target.value }))}
                            placeholder="0"
                          />
                        </div>
                      )}
                      <div className="form-row">
                        <label>Notes (optional)</label>
                        <input
                          type="text"
                          value={progressForm.notes}
                          onChange={(e) => setProgressForm((f) => ({ ...f, notes: e.target.value }))}
                          placeholder="Optional"
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" disabled={progressLoading}>
                        {progressLoading ? 'Submitting...' : 'Submit progress'}
                      </button>
                    </form>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : (
          <div className="no-active">
            <h2>Get Started</h2>
            <p>You don't have an active challenge or progression plan.</p>
            <div className="action-buttons">
              <Link to="/app/challenges" className="btn btn-primary">Browse Challenges</Link>
              <Link to="/progression" className="btn btn-secondary">Browse Plans</Link>
            </div>
          </div>
        )}

        <div className="stats">
          <div className="stat-card">
            <h3>Level</h3>
            <p className="stat-value">{user?.level ?? 1}</p>
          </div>
          <div className="stat-card">
            <h3>Total XP</h3>
            <p className="stat-value">{(user?.totalXp ?? 0).toLocaleString('en-US')}</p>
          </div>
          <div className="stat-card">
            <h3>Completed Challenges</h3>
            <p className="stat-value">{userData?.completedChallenges?.length ?? 0}</p>
          </div>
        </div>

        <Link to="/minigames" className="dashboard-minigames-cta">
          <div className="dashboard-minigames-cta-left">
            <span className="dashboard-minigames-label">🎮 Minigames</span>
            <p>Play daily games to earn bonus coins</p>
          </div>
          <span className="dashboard-minigames-arrow">Play now →</span>
        </Link>

        <Link to="/premium" className="dashboard-premium-cta">
          <div className="dashboard-premium-cta-left">
            <span className="dashboard-premium-label">Vyro Premium</span>
            <p>No ads · 2× rewards · Free daily spin</p>
          </div>
          <span className="dashboard-premium-arrow">See plans →</span>
        </Link>
      </div>
    </div>)}
    </div>
  );
};

export default Dashboard;

