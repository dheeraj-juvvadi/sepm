import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDemoUsers } from '../data/mockData';
import { HiOutlineCloud, HiOutlineServerStack, HiOutlineChartBarSquare, HiOutlineShieldCheck, HiOutlineCpuChip, HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import './LoginPage.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const demoUsers = getDemoUsers();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const session = await login(email, password);
      toast.success(`Welcome back, ${session.user.fullName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (user) => {
    setEmail(user.email);
    setPassword('Password123!');
    toast.success(`Filled credentials for ${user.fullName}`, { icon: '👤' });
  };

  return (
    <div className="login-layout">
      {/* ─── Brand Panel ─── */}
      <div className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">
            <HiOutlineCloud />
          </div>
          <h1>CloudNexus</h1>
          <p className="brand-tagline">
            Unified cloud management platform for teams that ship fast.
          </p>

          <div className="brand-features">
            <div className="brand-feature">
              <HiOutlineServerStack />
              <span>Infrastructure & deployment management</span>
            </div>
            <div className="brand-feature">
              <HiOutlineChartBarSquare />
              <span>Real-time performance monitoring</span>
            </div>
            <div className="brand-feature">
              <HiOutlineShieldCheck />
              <span>Access control & audit logging</span>
            </div>
            <div className="brand-feature">
              <HiOutlineCpuChip />
              <span>Service & resource orchestration</span>
            </div>
          </div>
        </div>

        <div className="brand-footer">
          <span>© 2025 CloudNexus</span>
        </div>
      </div>

      {/* ─── Login Form Panel ─── */}
      <div className="login-form-panel">
        <div className="form-container">
          <div className="form-header">
            <div className="mobile-logo">
              <HiOutlineCloud />
              <span>CloudNexus</span>
            </div>
            <h2>Sign in</h2>
            <p>Access your dashboard</p>
          </div>

          <div className="divider">
            <span>credentials</span>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <div className="password-label-row">
                <label htmlFor="password">Password</label>
                <button type="button" className="forgot-link" onClick={() => setShowReset(true)}>
                  Forgot?
                </button>
              </div>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                <span className="checkmark"></span>
                Remember this device
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <span className="spinner"></span>
              ) : (
                'Sign In'
              )}
              <span className="sr-only">{loading ? 'Signing in' : ''}</span>
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="demo-section">
            <p className="demo-title">Demo Accounts</p>
            <div className="demo-users">
              {demoUsers.map((u) => (
                <button key={u.email} className="demo-user-btn" onClick={() => fillDemo(u)}>
                  <div className="demo-avatar">{u.fullName.split(' ').map(n => n[0]).join('')}</div>
                  <div className="demo-info">
                    <span className="demo-name">{u.fullName}</span>
                    <span className="demo-meta">{u.tenant} · {u.role}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {showReset && (
            <div className="reset-panel" role="status">
              <p>This demo uses a local session store. Use a listed demo account with <strong>Password123!</strong> to sign in.</p>
              <button type="button" className="btn-secondary" onClick={() => setShowReset(false)}>Dismiss</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
