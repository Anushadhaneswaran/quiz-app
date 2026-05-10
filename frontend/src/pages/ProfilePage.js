import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ email: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/users/me')
      .then(r => {
        setProfile(r.data);
        setForm({ email: r.data.email, password: '' });
      })
      .catch(console.error);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { email: form.email };
      if (form.password) payload.password = form.password;
      await api.put('/users/me', payload);
      setMessage('✓ Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('✗ ' + (err.response?.data || 'Update failed'));
    } finally { setSaving(false); }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: '600px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }} className="animate-in">My Profile</h1>
        <p className="text-muted mb-32 animate-in">Manage your account details</p>

        {/* Stats */}
        {profile && (
          <div className="grid-2 mb-32 animate-in-delay-1">
            <div className="stat-card">
              <div className="stat-value">{profile.totalQuizzes}</div>
              <div className="stat-label">Quizzes Taken</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">
                {profile.averageScore ? `${Number(profile.averageScore).toFixed(1)}%` : '—'}
              </div>
              <div className="stat-label">Average Score</div>
            </div>
          </div>
        )}

        <div className="card animate-in-delay-2">
          <div className="flex items-center gap-16 mb-24">
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.5rem', fontFamily: 'Syne', fontWeight: 800,
            }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.2rem' }}>{user?.username}</div>
              <span className={`badge ${user?.role === 'ADMIN' ? 'badge-yellow' : 'badge-purple'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          {message && (
            <div style={{
              padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
              background: message.startsWith('✓') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
              border: `1px solid ${message.startsWith('✓') ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
              color: message.startsWith('✓') ? 'var(--accent-green)' : 'var(--accent-red)',
              fontSize: '0.9rem',
            }}>
              {message}
            </div>
          )}

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" value={user?.username || ''} disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email}
                onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password <span className="text-muted">(leave blank to keep current)</span></label>
              <input className="form-input" type="password" placeholder="••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} minLength={6} />
            </div>
            <div className="flex gap-8 mt-16">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button type="button" className="btn btn-danger" onClick={logout}>Logout</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
