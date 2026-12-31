import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import '../styles/AuthPage.css';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(formData.email, formData.password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'We couldn’t sign you in. Check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-shell">
        <aside className="auth-story">
          <div className="auth-story-brand"><span className="auth-brand-mark">s</span><span>shophub<span>.</span></span></div>
          <span className="auth-story-kicker">A MORE CONSIDERED KIND OF SHOPPING</span>
          <h2>Good things<br />are better <em>together.</em></h2>
          <p>Come back to the useful, lovely finds you had your eye on.</p>
          <div className="auth-story-rule" />
          <div className="auth-story-note"><span aria-hidden="true">✳</span> A little more considered, every day.</div>
          <span className="auth-story-index">SHOPHUB · EST. FOR EVERYDAY</span>
        </aside>

        <div className="auth-panel">
          <div className="auth-heading">
            <span className="auth-kicker">WELCOME BACK</span>
            <h1>Sign in to ShopHub.</h1>
            <p>Your next favorite is right where you left it.</p>
          </div>

          <GoogleSignInButton disabled={loading} mode="signin" onError={setError} />

          <div className="auth-divider"><span>or use your email</span></div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? 'Signing you in…' : 'Sign in'} <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">New to ShopHub? <Link to="/register">Create an account</Link></p>

          <details className="auth-demo-details">
            <summary>Need demo credentials?</summary>
            <p>customer@example.com</p>
            <p>password123</p>
          </details>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
