import { useState } from 'react';
import { User, Palette, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/auth.store';
import { Avatar } from '../components/ui/Avatar';

const USER_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#06b6d4',
];

export const SettingsPage = () => {
  const { user, updateProfile } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [selectedColor, setSelectedColor] = useState(user?.color || '#6366f1');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    setIsSaving(true);
    try {
      await updateProfile({ name: name.trim(), color: selectedColor });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="app-header">
        <h1 className="page-title">Settings</h1>
      </div>

      <div className="app-content" style={{ maxWidth: 600 }}>
        {/* Profile Card */}
        <div
          style={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            marginBottom: '1.25rem',
          }}
        >
          <div
            style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <User size={16} style={{ color: 'var(--color-brand)' }} />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Profile</h2>
          </div>

          <div style={{ padding: '1.5rem' }}>
            {/* Avatar Preview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <Avatar name={name || 'U'} color={selectedColor} size="lg" />
              <div>
                <p style={{ fontWeight: 600, fontSize: '1rem' }}>{name || 'Your Name'}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{user?.email}</p>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label">Display Name</label>
              <input
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label className="form-label">Email</label>
              <input
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            {/* Color */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Palette size={13} />Avatar Color
              </label>
              <div className="color-grid" style={{ gridTemplateColumns: 'repeat(10, 1fr)' }}>
                {USER_COLORS.map((color) => (
                  <div
                    key={color}
                    className={`color-swatch ${selectedColor === color ? 'selected' : ''}`}
                    style={{ background: color }}
                    onClick={() => setSelectedColor(color)}
                  />
                ))}
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? <div className="spinner" /> : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* Account Info */}
        <div
          style={{
            background: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <Shield size={16} style={{ color: 'var(--color-brand)' }} />
            <h2 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Account</h2>
          </div>
          <div style={{ padding: '1.5rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem 0',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <div>
                <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>Member since</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
