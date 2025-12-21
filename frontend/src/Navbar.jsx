import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import LanguageSelector from './components/LanguageSelector';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const urlUserId = searchParams.get('id');
  
  // Use URL param or auth context user ID
  const userId = urlUserId || user?.userId || user?.spotifyUserId;

  const getLink = (path) => (userId ? `${path}?id=${userId}` : path);

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    setIsMenuOpen(false);
    navigate('/', { replace: true });
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  // Close menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const isLoggedIn = userId || user;

  return (
    <>
    <nav className="navbar">
      <div className="navbar-left">
          <Link to={getLink('/')} className="navbar-logo" onClick={handleLinkClick}>
            <img src="/logo.svg" alt="Soma Logo" />
          </Link>
          <ul className="navbar-links desktop-only">
          <li><Link to={getLink('/')}>{t('nav.welcome')}</Link></li>
          <li><Link to={getLink('/home')}>{t('nav.home')}</Link></li>
          <li><Link to={getLink('/add-playlist')}>{t('nav.addPlaylist')}</Link></li>
          <li><Link to={getLink('/statistics')}>{t('nav.statistics')}</Link></li>
        </ul>
      </div>
        <div className="navbar-right desktop-only">
          <LanguageSelector variant="buttons" />
          {isLoggedIn ? (
          <>
            <Link to={getLink('/profile')} className="profile-link">{t('nav.profile')}</Link>
              <a href="/" onClick={handleLogout} className="auth-link">{t('nav.logout')}</a>
            </>
          ) : (
            <Link to="/login" className="auth-link login-btn">{t('nav.login')}</Link>
          )}
        </div>
        
        {/* Mobile hamburger button */}
        <button 
          className={`hamburger ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
          <span className="hamburger-line"></span>
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <div 
        className={`mobile-menu-overlay ${isMenuOpen ? 'open' : ''}`}
        onClick={() => setIsMenuOpen(false)}
      />

      {/* Mobile menu */}
      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-links">
          <li>
            <Link to={getLink('/')} onClick={handleLinkClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
              {t('nav.welcome')}
            </Link>
          </li>
          <li>
            <Link to={getLink('/home')} onClick={handleLinkClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
              {t('nav.home')}
            </Link>
          </li>
          <li>
            <Link to={getLink('/add-playlist')} onClick={handleLinkClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
              {t('nav.addPlaylist')}
            </Link>
          </li>
          <li>
            <Link to={getLink('/statistics')} onClick={handleLinkClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/></svg>
              {t('nav.statistics')}
            </Link>
          </li>
        </ul>
        
        <div className="mobile-menu-divider"></div>
        
        <div className="mobile-lang-section">
          <LanguageSelector />
        </div>
        
        <div className="mobile-menu-divider"></div>
        
        <div className="mobile-auth-section">
          {isLoggedIn ? (
            <>
              <Link to={getLink('/profile')} className="mobile-profile-link" onClick={handleLinkClick}>
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
                {t('nav.profile')}
              </Link>
              <a href="/" onClick={handleLogout} className="mobile-logout-link">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>
                {t('nav.logout')}
              </a>
          </>
        ) : (
            <Link to="/login" className="mobile-login-link" onClick={handleLinkClick}>
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 7L9.6 8.4l2.6 2.6H2v2h10.2l-2.6 2.6L11 17l5-5-5-5zm9 12h-8v2h8c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-8v2h8v14z"/></svg>
              {t('nav.login')}
            </Link>
        )}
        </div>
      </div>
    </>
  );
}

export default Navbar;
