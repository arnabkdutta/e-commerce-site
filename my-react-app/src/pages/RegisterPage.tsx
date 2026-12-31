import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import '../styles/AuthPage.css';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '', firstName: '', lastName: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Those passwords don’t match yet. Please try again.');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'We couldn’t create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-shell auth-shell-register">
        <aside className="auth-story">
          <div className="auth-story-brand"><span className="auth-brand-mark">s</span><span>shophub<span>.</span></span></div>
          <span className="auth-story-kicker">MAKE YOURSELF AT HOME</span>
          <h2>Find your<br />everyday <em>favorites.</em></h2>
          <p>A good little corner of the internet for things worth keeping close.</p>
          <div className="auth-story-rule" />
          <ul className="auth-benefit-list">
            <li><span>01</span> Lovely finds, all in one place</li>
            <li><span>02</span> Easy, secure checkout</li>
            <li><span>03</span> Your orders, always close by</li>
          </ul>
          <span className="auth-story-index">SHOPHUB · EST. FOR EVERYDAY</span>
        </aside>

        <div className="auth-panel">
          <div className="auth-heading">
            <span className="auth-kicker">A GOOD PLACE TO START</span>
            <h1>Create your account.</h1>
            <p>Save your details and keep your good finds together.</p>
          </div>

          <GoogleSignInButton disabled={loading} mode="signup" onError={setError} />

          <div className="auth-divider"><span>or sign up with email</span></div>

          <form onSubmit={handleSubmit}>
            <div className="auth-name-row">
              <div className="auth-field">
                <label htmlFor="register-first-name">First name</label>
                <input
                  id="register-first-name"
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="auth-field">
                <label htmlFor="register-last-name">Last name</label>
                <input
                  id="register-last-name"
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              minLength={6}
              value={formData.password}
              onChange={handleChange}
              required
            />

            <label htmlFor="register-confirm-password">Confirm password</label>
            <input
              id="register-confirm-password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Enter your password again"
              minLength={6}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? 'Creating your account…' : 'Create account'} <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-terms">By joining, you agree to ShopHub’s terms and privacy policy.</p>
        </div>
      </div>
    </section>
  );
};

export default RegisterPage;
