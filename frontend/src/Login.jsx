import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import './Login.css';
import './Register.css';
import Navbar from './Navbar';
import Footer from './Footer';

function Login() {
  const [spotifyLoginLink, setSpotifyLoginLink] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { login, user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      const redirectTo = location.state?.from || '/home';
      navigate(`${redirectTo}?id=${user.userId || user.spotifyUserId}`);
    }
  }, [user, navigate, location]);

  useEffect(() => {
    fetch('/api/login')
      .then((response) => response.text())
      .then((link) => setSpotifyLoginLink(link))
      .catch((error) => console.error('Error fetching login link:', error));

    // Check for messages from redirect
    if (location.state?.from) {
      setError(`Please log in to access ${location.state.from}`);
    }
    
    // Check for error in URL params (from OAuth callback)
    const params = new URLSearchParams(location.search);
    if (params.get('error')) {
      setError('Authentication failed. Please try again.');
    }
  }, [location]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      const redirectTo = location.state?.from || '/home';
      navigate(`${redirectTo}?id=${data.userId}`);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-container'>
      <Navbar />
      <div className="login-wrapper">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm0-5.5c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/>
              </svg>
            </div>
            <h1>{t('login.welcomeBack')}</h1>
            <p>{t('login.signInToContinue')}</p>
          </div>

          {error && (
            <div className="login-alert error-alert">
              <span className="alert-icon">!</span>
              {error}
            </div>
          )}

          {!showEmailForm ? (
            <>
          <div className="login-actions">
                <a href={spotifyLoginLink} className="spotify-login-btn">
              <svg className="spotify-logo" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
                  {t('auth.loginWithSpotify')}
            </a>
            
                <button 
                  onClick={() => setShowEmailForm(true)} 
                  className="email-login-btn"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="email-icon">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                  {t('login.continueWithEmail')}
            </button>
          </div>

              <p className="auth-switch">
                {t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link>
              </p>
            </>
          ) : (
            <>
              <form onSubmit={handleEmailLogin} className="auth-form">
                <div className="form-group">
                  <label htmlFor="email">{t('auth.email')}</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder')}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">{t('auth.password')}</label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder')}
                    required
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? (
                    <span className="btn-loader"></span>
                  ) : (
                    t('auth.loginButton')
                  )}
                </button>
              </form>

              <button 
                onClick={() => setShowEmailForm(false)} 
                className="back-btn"
              >
                ← {t('login.backToOptions')}
              </button>

              <p className="auth-switch">
                {t('auth.noAccount')} <Link to="/register">{t('auth.register')}</Link>
              </p>
            </>
          )}

          <div className="login-features">
            <div className="feature">
              <span className="feature-check">✓</span>
              <span>{t('login.secureTransfer')}</span>
            </div>
            <div className="feature">
              <span className="feature-check">✓</span>
              <span>{t('login.noPasswordStored')}</span>
            </div>
            <div className="feature">
              <span className="feature-check">✓</span>
              <span>{t('login.freeForever')}</span>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Login;
