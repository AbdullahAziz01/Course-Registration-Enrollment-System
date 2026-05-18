import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const from = loc.state?.from?.pathname || '/';

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-brand">
          <span className="logo-mark">B</span>
          <div>
            <h1 style={{ margin: 0 }}>Welcome back</h1>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
              Sign in to Bahria Registrar
            </p>
          </div>
        </div>
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="u">Username</label>
            <input id="u" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
          </div>
          <div className="field">
            <label htmlFor="p">Password</label>
            <input
              id="p"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p style={{ marginTop: '1.25rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.9rem' }}>
          New here? <Link to="/register">Create an account</Link>
        </p>
        <p style={{ marginTop: 8, textAlign: 'center', fontSize: '0.8rem', color: 'var(--muted)' }}>
          Demo: <strong>admin</strong> / <strong>password</strong> · <strong>ali.student</strong> / <strong>password</strong>
        </p>
      </div>
      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          background: radial-gradient(ellipse 80% 60% at 50% -20%, rgba(255,107,53,0.2), transparent),
            var(--bg);
        }
        .auth-card { max-width: 420px; width: 100%; }
        .auth-brand { display: flex; gap: 14px; align-items: center; margin-bottom: 1.5rem; }
        .auth-brand .logo-mark {
          width: 48px; height: 48px; border-radius: 14px;
          background: linear-gradient(135deg, var(--primary), #ff9f70);
          display: flex; align-items: center; justify-content: center;
          font-weight: 800; color: white; font-size: 1.25rem; flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
