import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './DeleteAccountModal.css';

interface Props {
  onClose: () => void;
}

export default function DeleteAccountModal({ onClose }: Props) {
  const { deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (confirm !== 'DELETE') return;
    setLoading(true);
    setError('');
    try {
      await deleteAccount();
      navigate('/');
    } catch (err: any) {
      const msg = err.message ?? '';
      setError(
        msg.includes('recent') || msg.includes('credential')
          ? 'For security, please log out and log back in before deleting your account.'
          : 'Something went wrong. Please try again.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="dam-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="dam-modal" role="dialog" aria-modal="true" aria-labelledby="dam-title">
        <div className="dam-header">
          <div className="dam-icon">!</div>
          <h2 id="dam-title">Delete your account</h2>
          <p className="dam-subtitle">This action is permanent and cannot be undone.</p>
        </div>

        <ul className="dam-consequences">
          <li>Your Vyro account will be permanently deleted</li>
          <li>All your profile data and settings will be removed</li>
          <li>Your challenges, XP, and points will be lost</li>
          <li>You will be signed out immediately</li>
        </ul>

        <div className="dam-confirm-block">
          <label className="dam-confirm-label" htmlFor="dam-input">
            Type <strong>DELETE</strong> to confirm:
          </label>
          <input
            id="dam-input"
            className="dam-input"
            type="text"
            value={confirm}
            onChange={(e) => { setConfirm(e.target.value); setError(''); }}
            placeholder="DELETE"
            autoComplete="off"
            autoFocus
          />
          {error && <p className="dam-error">{error}</p>}
        </div>

        <div className="dam-actions">
          <button className="dam-cancel" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="dam-delete"
            onClick={handleDelete}
            disabled={confirm !== 'DELETE' || loading}
          >
            {loading ? 'Deleting...' : 'Delete account'}
          </button>
        </div>
      </div>
    </div>
  );
}
