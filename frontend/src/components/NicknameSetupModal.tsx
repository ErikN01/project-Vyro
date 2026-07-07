import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './NicknameSetupModal.css';

const STORAGE_KEY = 'vyro_nickname_prompted';

export function shouldShowNicknamePrompt(uid: string, hasNickname: boolean): boolean {
  if (hasNickname) return false;
  return !localStorage.getItem(`${STORAGE_KEY}_${uid}`);
}

export function markNicknamePromptSeen(uid: string) {
  localStorage.setItem(`${STORAGE_KEY}_${uid}`, '1');
}

interface Props {
  onClose: () => void;
}

export default function NicknameSetupModal({ onClose }: Props) {
  const { user, updateNickname } = useAuth();
  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const dismiss = () => {
    if (user) markNicknamePromptSeen(user.id);
    onClose();
  };

  const handleSave = async () => {
    const trimmed = nickname.trim();
    if (!trimmed) return;
    setSaving(true);
    setError('');
    try {
      await updateNickname(trimmed);
      if (user) markNicknamePromptSeen(user.id);
      onClose();
    } catch {
      setError('Failed to save. Try again.');
      setSaving(false);
    }
  };

  return (
    <div className="nsm-overlay">
      <div className="nsm-modal" role="dialog" aria-modal="true" aria-labelledby="nsm-title">
        <div className="nsm-logo">
          <img src="/images/Vyro-logo2.png" alt="Vyro" />
        </div>
        <h2 id="nsm-title">Welcome to Vyro!</h2>
        <p className="nsm-subtitle">
          Choose a nickname that will appear on your dashboard. You can always change it later in Profile settings.
        </p>

        <div className="nsm-field">
          <input
            className="nsm-input"
            type="text"
            value={nickname}
            onChange={(e) => { setNickname(e.target.value); setError(''); }}
            placeholder="Your nickname"
            maxLength={32}
            autoFocus
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
          />
          <span className="nsm-char-count">{nickname.length}/32</span>
        </div>
        {error && <p className="nsm-error">{error}</p>}

        <div className="nsm-actions">
          <button className="nsm-skip" onClick={dismiss} disabled={saving}>
            Skip for now
          </button>
          <button
            className="nsm-save"
            onClick={handleSave}
            disabled={!nickname.trim() || saving}
          >
            {saving ? 'Saving...' : 'Set nickname'}
          </button>
        </div>
      </div>
    </div>
  );
}
