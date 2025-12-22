import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';
import { apiFetch } from './api';
import './Home.css';

function Home() {
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, setSpotifyUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const userId = searchParams.get('id');

  // Handle Spotify OAuth callback - persist user to AuthContext
  useEffect(() => {
    if (userId && !user) {
      // User arrived with ID in URL but no auth context - this is a Spotify OAuth callback
      // Persist the Spotify user to AuthContext and localStorage
      setSpotifyUser(userId);
    }
  }, [userId, user, setSpotifyUser]);

  useEffect(() => {
    if (!userId) {
      navigate('/login', { state: { from: '/home' } });
    } else {
      apiFetch(`/api/home?id=${userId}`)
        .then((response) => response.text())
        .then((data) => {
          // Extract name from "Welcome, <name>" format
          const name = data.startsWith('Welcome, ') ? data.substring(9) : data;
          setDisplayName(name);
        })
        .catch((error) => console.error('Error fetching message:', error));
    }
  }, [userId, navigate]);

  useEffect(() => {
    if (userId) {
      apiFetch(`/api/user-avatar?id=${userId}`)
        .then(res => res.text())
        .then(url => setAvatarUrl(url))
        .catch(error => console.error('Error fetching avatar:', error));
    }
  }, [userId]);

  // Get first letter for avatar placeholder
  const getAvatarLetter = () => {
    if (!displayName) return 'U';
    // Skip "spotify_" prefix if present
    const cleanName = displayName.startsWith('spotify_') ? displayName.substring(8) : displayName;
    return cleanName.charAt(0).toUpperCase() || 'U';
  };

  const getLink = (path) => `${path}?id=${userId}`;

  return (
    <div className="page-container">
      <Navbar />
      <div className="home-content">
        <div className="home-hero">
          <div className="hero-content">
            <div className="user-welcome">
              <div className="avatar-wrapper">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile" className="hero-avatar" />
                ) : (
                  <div className="hero-avatar-placeholder">
                    {getAvatarLetter()}
                  </div>
                )}
              </div>
              <div className="welcome-text-container">
                <h1>{t('home.welcome_user')}, {displayName || 'User'}</h1>
                <p>{t('dashboard.readyToManage')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Transfer Card */}
          <Link to={getLink('/add-playlist')} className="dashboard-card transfer-card">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
              </svg>
            </div>
            <div className="card-content">
              <h3>{t('dashboard.transferPlaylist')}</h3>
              <p>{t('dashboard.transferDesc')}</p>
              <span className="card-action">{t('dashboard.startTransfer')} &rarr;</span>
            </div>
          </Link>

          {/* Statistics Card */}
          <Link to={getLink('/statistics')} className="dashboard-card stats-card">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
              </svg>
            </div>
            <div className="card-content">
              <h3>{t('dashboard.yourStatistics')}</h3>
              <p>{t('dashboard.statsDesc')}</p>
              <span className="card-action">{t('dashboard.viewStats')} &rarr;</span>
            </div>
          </Link>

          {/* Profile Card */}
          <Link to={getLink('/profile')} className="dashboard-card profile-card">
            <div className="card-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
            <div className="card-content">
              <h3>{t('dashboard.yourProfile')}</h3>
              <p>{t('dashboard.profileDesc')}</p>
              <span className="card-action">{t('dashboard.manageProfile')} &rarr;</span>
            </div>
          </Link>
        </div>
      </div>
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default Home;
