import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import LiveDateTime from '../components/LiveDateTime';
import LoginAnimatedBackground from '../components/LoginAnimatedBackground';
import '../styles/login-page.css';
import '../styles/login-ambient.css';

export default function LoginPage() {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(loginId, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <LoginAnimatedBackground />
      <div className="login-datetime-bar">
        <LiveDateTime />
      </div>
      <div className="login-theme-bar">
        <ThemeToggle />
      </div>
      <div className="login-layout">
        <div className="login-layout__brand" aria-hidden="true" />
        <aside className="login-layout__panel">
        <div className="login-card">
          <div className="login-logo">
            <img src="/logo.svg" alt="ONGC IT Support" />
            <h1>IT Support &amp; Service Management</h1>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
            <label htmlFor="loginId">ID</label>
            <input
              id="loginId"
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="e.g. 12243"
              autoComplete="username"
            />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
            />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <LogIn size={18} />
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
        </div>
        </aside>
      </div>
    </div>
  );
}
