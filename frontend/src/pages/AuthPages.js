import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// =================== LOGIN ===================
export function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setLoading(true);

    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {

      // SAFE ERROR HANDLING
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Invalid credentials. Try admin / password123';

      setError(String(errorMessage));

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page centered" style={{ minHeight: '100vh' }}>
      <div
        className="card card-glow animate-in"
        style={{ width: '100%', maxWidth: '420px' }}
      >
        <div className="text-center mb-32">
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
            Welcome back
          </h2>

          <p className="text-muted text-sm">
            Sign in to your account
          </p>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '20px',
              color: '#FCA5A5',
              fontSize: '0.9rem'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label className="form-label">
              Username
            </label>

            <input
              className="form-input"
              type="text"
              placeholder="Enter username"
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Password
            </label>

            <input
              className="form-input"
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            style={{ marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>

        </form>

        <div className="text-center mt-24 text-sm text-muted">
          No account?{' '}
          <Link
            to="/register"
            style={{ color: 'var(--primary-light)' }}
          >
            Sign up free
          </Link>
        </div>

        <div
          className="text-center mt-16"
          style={{
            padding: '12px',
            background: 'var(--bg-elevated)',
            borderRadius: '8px',
            fontSize: '0.8rem',
            color: 'var(--text-muted)'
          }}
        >
          Demo:
          <strong style={{ color: 'var(--text)' }}>
            {' '}admin
          </strong>
          {' / '}
          <strong style={{ color: 'var(--text)' }}>
            password123
          </strong>
        </div>

      </div>
    </div>
  );
}

// =================== REGISTER ===================
export function RegisterPage() {

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError('');
    setLoading(true);

    try {

      await register(form);
      navigate('/dashboard');

    } catch (err) {

      // SAFE ERROR HANDLING
      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Try again.';

      setError(String(errorMessage));

    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="page centered" style={{ minHeight: '100vh' }}>

      <div
        className="card card-glow animate-in"
        style={{ width: '100%', maxWidth: '420px' }}
      >

        <div className="text-center mb-32">

          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
            Create account
          </h2>

          <p className="text-muted text-sm">
            Join QuizMaster today — it's free
          </p>

        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '8px',
              padding: '12px 16px',
              marginBottom: '20px',
              color: '#FCA5A5',
              fontSize: '0.9rem'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label className="form-label">
              Username
            </label>

            <input
              className="form-input"
              type="text"
              placeholder="Choose a username"
              minLength={3}
              value={form.username}
              onChange={(e) =>
                setForm({
                  ...form,
                  username: e.target.value
                })
              }
              required
            />

          </div>

          <div className="form-group">

            <label className="form-label">
              Email
            </label>

            <input
              className="form-input"
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value
                })
              }
              required
            />

          </div>

          <div className="form-group">

            <label className="form-label">
              Password
            </label>

            <input
              className="form-input"
              type="password"
              placeholder="At least 6 characters"
              minLength={6}
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
              required
            />

          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            style={{ marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>

        </form>

        <div className="text-center mt-24 text-sm text-muted">

          Already have an account?{' '}

          <Link
            to="/login"
            style={{ color: 'var(--primary-light)' }}
          >
            Sign in
          </Link>

        </div>

      </div>
    </div>
  );
}