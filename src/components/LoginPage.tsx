import { type FormEvent, useState } from 'react';
import logo from '../assets/logo.png';

export const DEFAULT_EMAIL = 'demo@aivoice.app';
export const DEFAULT_PASSWORD = 'demo1234';

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
}

/**
 * Simple email/password login screen with pre-filled default credentials.
 */
export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both email and password.');
      return;
    }

    if (trimmedEmail !== DEFAULT_EMAIL || password !== DEFAULT_PASSWORD) {
      setError(`Invalid credentials.`);
      return;
    }

    setError('');
    onLoginSuccess(trimmedEmail);
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <img src={logo} alt="AI Voice Assistant logo" className="auth-logo" />
        <h1 className="auth-title">AI Voice Assistant</h1>
        <p className="auth-subtitle">Sign in to start your voice session</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <div className="password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit-btn">
            Sign in
          </button>
        </form>

      </div>
    </div>
  );
}
