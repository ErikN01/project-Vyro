import { useEffect, useState } from 'react';
import axios from 'axios';
import './ProgressionPlans.css';

interface Milestone {
  week: number;
  target: {
    distance?: number;
    duration?: number;
    reps?: number;
  };
  reward: {
    type: string;
    value: string | number;
    description: string;
  };
}

interface ProgressionPlan {
  _id: string;
  name: string;
  description: string;
  exerciseType: string;
  duration: number;
  milestones: Milestone[];
}

const ProgressionPlans = () => {
  const [plans, setPlans] = useState<ProgressionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPlans();
  }, []);

  // Get all progression plans
  const fetchPlans = async () => {
    try {
      const response = await axios.get('/api/progression');
      setPlans(response.data);
    } catch (error) {
      console.error('Error fetching progression plans:', error);
    } finally {
      setLoading(false);
    }
  };

  // Start a progression plan
  const joinPlan = async (planId: string) => {
    try {
      await axios.post(`/api/progression/${planId}/join`);
      setMessage('Progression plan started successfully!');
      setTimeout(() => setMessage(''), 3000);
      window.location.href = '/dashboard';
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to start progression plan');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return <div className="loading">Loading progression plans...</div>;
  }

  return (
    <div className="progression-page">
      <h1>Progression Plans</h1>
      <p className="page-subtitle">Follow structured training plans and track your journey!</p>
      
      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <div className="plans-grid">
        {plans.length === 0 ? (
          <p className="no-plans">No progression plans available at the moment.</p>
        ) : (
          plans.map((plan) => (
            <div key={plan._id} className="plan-card">
              <h3>{plan.name}</h3>
              <p className="plan-description">{plan.description}</p>
              
              <div className="plan-info">
                <div className="info-item">
                  <span className="info-label">Type:</span>
                  <span className="info-value">{plan.exerciseType}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Duration:</span>
                  <span className="info-value">{plan.duration} weeks</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Milestones:</span>
                  <span className="info-value">{plan.milestones.length}</span>
                </div>
              </div>

              <div className="milestones-preview">
                <h4>Milestones:</h4>
                <div className="milestones-list">
                  {plan.milestones.slice(0, 3).map((milestone, idx) => (
                    <div key={idx} className="milestone-item">
                      <span>Week {milestone.week}:</span>
                      <span>{milestone.reward.description}</span>
                    </div>
                  ))}
                  {plan.milestones.length > 3 && (
                    <p className="more-milestones">+ {plan.milestones.length - 3} more milestones</p>
                  )}
                </div>
              </div>

              <button
                onClick={() => joinPlan(plan._id)}
                className="join-btn"
              >
                Start Plan
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProgressionPlans;

