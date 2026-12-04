import { useState } from 'react';
import { api } from '../api';

function Brand({ compact = false }) {
  return (
    <div className={`brand${compact ? ' brand--compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M16 3.5 28 10v12L16 28.5 4 22V10L16 3.5Z" fill="currentColor" />
          <path d="m10.5 16 3.7 3.7 7.8-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="brand-name">orbit<span>crm</span></span>
    </div>
  );
}

export default function AuthScreen({ onAuthenticated }) {
  const [isSignIn, setIsSignIn] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const changeMode = (signInMode) => {
    setIsSignIn(signInMode);
    setError('');
    setNotice('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);

    try {
      if (isSignIn) {
        const result = await api.login({ email: email.trim(), password });
        onAuthenticated(result.data.token, result.data.user);
      } else {
        await api.register({ name: name.trim(), email: email.trim(), password });
        setName('');
        setPassword('');
        setIsSignIn(true);
        setNotice('Account created. Sign in to open your workspace.');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Brand />
        <div className="auth-story-content">
          <div className="eyebrow"><span className="eyebrow-dot" /> CUSTOMER RELATIONSHIPS, IN FOCUS</div>
          <h1>Make every<br />customer feel<br /><em>remembered.</em></h1>
          <p>Keep the people behind your business close. One calm, clear workspace for every relationship.</p>
          <div className="story-foot">
            <div className="avatar-stack" aria-hidden="true">
              <span>J</span><span>M</span><span>A</span><span>+</span>
            </div>
            <span>Thoughtful relationships.<br /><strong>Better business.</strong></span>
          </div>
        </div>
        <div className="story-decoration story-decoration--one" />
        <div className="story-decoration story-decoration--two" />
        <span className="story-index">01 / YOUR CUSTOMER WORKSPACE</span>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand"><Brand compact /></div>
          <div className="auth-heading">
            <span className="section-kicker">{isSignIn ? 'WELCOME BACK' : 'GET STARTED'}</span>
            <h2>{isSignIn ? 'Sign in to Orbit' : 'Create your account'}</h2>
            <p>{isSignIn ? 'Pick up right where your customer relationships are.' : 'Your customer workspace is a few details away.'}</p>
          </div>

          {notice && <div className="notice notice--success" role="status">{notice}</div>}
          {error && <div className="notice notice--error" role="alert">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isSignIn && (
              <label className="field">
                <span>Your name</span>
                <input autoComplete="name" name="name" placeholder="e.g. Alex Morgan" required value={name} onChange={(event) => setName(event.target.value)} />
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <input autoComplete="email" name="email" placeholder="you@company.com" required type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="field">
              <span>Password</span>
              <input autoComplete={isSignIn ? 'current-password' : 'new-password'} name="password" placeholder="Enter your password" required type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button className="button button--primary auth-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (isSignIn ? 'Signing in...' : 'Creating account...') : (isSignIn ? 'Sign in' : 'Create account')}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {isSignIn ? 'New to Orbit?' : 'Already have an account?'}
            <button type="button" onClick={() => changeMode(!isSignIn)}>
              {isSignIn ? 'Create an account' : 'Sign in'}
            </button>
          </p>
          <p className="auth-privacy">Your workspace is private and only accessible to you.</p>
        </div>
        <span className="auth-copyright">© 2026 Orbit CRM</span>
      </section>
    </main>
  );
}
