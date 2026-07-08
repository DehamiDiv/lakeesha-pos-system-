import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, AlertTriangle, ArrowRight, ShieldCheck, Sun, Moon } from 'lucide-react';
import { mockApi } from '../services/mockApi';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const navigate = useNavigate();

  useEffect(() => {
    // If user is already logged in, send them directly to dashboard
    if (mockApi.getCurrentUser()) {
      navigate('/dashboard');
    }
  }, [navigate]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    
    if (!validate()) return;

    setLoading(true);
    try {
      await mockApi.login(email, password);
      // Successful login
      navigate('/dashboard');
    } catch (err) {
      setGeneralError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
    setGeneralError('');
  };

  return (
    <div className="login-wrapper">
      {/* Background blobs for premium glassmorphic effect */}
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🛒</div>
          <h1 className="login-title">Lakeesha Super Center</h1>
          <p className="login-subtitle">Sign in to manage retail grocery operations</p>
        </div>

        {generalError && (
          <div className="error-alert">
            <AlertTriangle size={18} />
            <span>{generalError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <Mail className="input-icon-left" size={18} />
              <input
                id="email"
                type="email"
                className={`form-input icon-padded-left ${errors.email ? 'input-error-border' : ''}`}
                placeholder="admin@pos.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
                }}
              />
            </div>
            {errors.email && (
              <span className="form-error">
                <AlertTriangle size={12} /> {errors.email}
              </span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className="input-with-icon">
              <KeyRound className="input-icon-left" size={18} />
              <input
                id="password"
                type="password"
                className={`form-input icon-padded-left ${errors.password ? 'input-error-border' : ''}`}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
                }}
              />
            </div>
            {errors.password && (
              <span className="form-error">
                <AlertTriangle size={12} /> {errors.password}
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? (
              <span className="spinner"></span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="demo-credentials-container">
          <div className="demo-title">
            <ShieldCheck size={14} />
            <span>Demo Quick Login</span>
          </div>
          <div className="demo-buttons">
            <button 
              type="button" 
              onClick={() => handleDemoLogin('admin@pos.com', 'admin123')}
              className="demo-btn admin-theme"
            >
              <span>Admin Profile</span>
              <small>Manager Access</small>
            </button>
            <button 
              type="button" 
              onClick={() => handleDemoLogin('cashier@pos.com', 'cashier123')}
              className="demo-btn cashier-theme"
            >
              <span>Cashier Profile</span>
              <small>Checkout Access</small>
            </button>
          </div>
        </div>

        <button onClick={toggleTheme} className="login-theme-toggle">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Theme</span>
        </button>
      </div>

      <style>{`
        .login-wrapper {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--bg-primary);
          position: relative;
          overflow: hidden;
          padding: 1.5rem;
        }

        /* Ambient glowing circles */
        .bg-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.15;
          z-index: 0;
        }

        .blob-1 {
          width: 400px;
          height: 400px;
          background: #6366f1;
          top: -100px;
          left: -100px;
        }

        .blob-2 {
          width: 550px;
          height: 550px;
          background: #10b981;
          bottom: -150px;
          right: -100px;
        }

        .login-card {
          width: 100%;
          max-width: 460px;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 3rem 2.5rem;
          box-shadow: var(--shadow-lg), var(--shadow-glow);
          z-index: 1;
          animation: scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-logo {
          font-size: 2.25rem;
          background: linear-gradient(135deg, #818cf8, #4f46e5);
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          color: #ffffff;
          margin: 0 auto 1rem;
          box-shadow: 0 8px 24px rgba(79, 70, 229, 0.4);
        }

        .login-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.03em;
        }

        .login-subtitle {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-top: 0.5rem;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon-left {
          position: absolute;
          left: 0.875rem;
          color: var(--text-muted);
          pointer-events: none;
        }

        .icon-padded-left {
          padding-left: 2.5rem !important;
        }

        .input-error-border {
          border-color: var(--danger) !important;
        }

        .error-alert {
          background-color: var(--danger-glow);
          border: 1px solid var(--danger);
          color: var(--danger);
          padding: 0.875rem 1rem;
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          animation: slideIn 0.2s ease-out;
        }

        .login-btn {
          width: 100%;
          padding: 0.75rem 1.5rem;
          font-size: 0.95rem;
          margin-top: 1.5rem;
        }

        .demo-credentials-container {
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px dashed var(--border-color);
        }

        .demo-title {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.825rem;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 0.875rem;
        }

        .demo-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .demo-btn {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          padding: 0.625rem 0.875rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          background: var(--bg-surface);
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }

        .demo-btn span {
          font-size: 0.825rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .demo-btn small {
          font-size: 0.7rem;
          color: var(--text-muted);
          margin-top: 0.125rem;
        }

        .demo-btn:hover {
          border-color: var(--border-active);
          background: var(--bg-surface-hover);
          transform: translateY(-1px);
        }

        .admin-theme:hover {
          box-shadow: 0 4px 10px rgba(99, 102, 241, 0.1);
        }

        .cashier-theme:hover {
          box-shadow: 0 4px 10px rgba(16, 185, 129, 0.1);
        }

        .login-theme-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 0.775rem;
          margin: 1.5rem auto 0;
          cursor: pointer;
          font-weight: 500;
        }

        .login-theme-toggle:hover {
          color: var(--text-primary);
        }

        .spinner {
          width: 1.25rem;
          height: 1.25rem;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .login-card {
            padding: 2rem 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
