import { useEffect, useState } from 'react';
import axios from 'axios';
import './WaitlistAdmin.css';
import { useAuth } from '../context/AuthContext';

interface WaitlistEntry {
  id: string;
  email: string;
  name?: string;
  source?: string;
  createdAt: string;
}

interface WaitlistStats {
  total: number;
  recent: number;
  bySource: Array<{ _id: string | null; count: number }>;
}

const WaitlistAdmin = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [stats, setStats] = useState<WaitlistStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Only fetch data if user is admin
    if (user?.role === 'admin') {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [entriesRes, statsRes] = await Promise.all([
        axios.get('/api/waitlist'),
        axios.get('/api/waitlist/stats')
      ]);
      setEntries(entriesRes.data.entries);
      setStats(statsRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load waitlist data');
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!window.confirm('Remove this email from the waitlist?')) return;

    try {
      await axios.delete(`/api/waitlist/${id}`);
      setMessage('Entry removed from waitlist');
      // Refresh data after delete
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setMessage(err.response?.data?.message || 'Failed to remove entry');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading waitlist data...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="waitlist-admin">
        <h1>Waitlist Overview</h1>
        <p className="admin-error">Access denied. Admins only.</p>
      </div>
    );
  }

  if (error) {
    return <div className="admin-error">{error}</div>;
  }

  return (
    <div className="waitlist-admin">
      <h1>Waitlist Overview</h1>

      {message && <div className="admin-message success">{message}</div>}
      
      {stats && (
        <div className="stats-section">
          <div className="stat-card">
            <h3>Total Count</h3>
            <p className="stat-number">{stats.total}</p>
          </div>
          <div className="stat-card">
            <h3>Last 30 Days</h3>
            <p className="stat-number">{stats.recent}</p>
          </div>
          <div className="stat-card">
            <h3>Sources</h3>
            <div className="sources-list">
              {stats.bySource.map((item, idx) => (
                <div key={idx} className="source-item">
                  <span>{item._id || 'Unknown'}:</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="entries-section">
        <h2>All Sign-ups ({entries.length})</h2>
        <div className="entries-table">
          <table>
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Source</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.email}</td>
                  <td>{entry.name || '-'}</td>
                  <td>{entry.source || '-'}</td>
                  <td>{new Date(entry.createdAt).toLocaleDateString('en-US')}</td>
                  <td>
                    <button
                      className="waitlist-remove-btn"
                      onClick={() => deleteEntry(entry.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button onClick={fetchData} className="refresh-btn">
        Refresh Data
      </button>
    </div>
  );
};

export default WaitlistAdmin;

