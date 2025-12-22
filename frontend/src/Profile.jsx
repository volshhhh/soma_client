import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';
import { apiFetch } from './api';
import './Profile.css';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', email: '' });
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });
  
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, updateSpotifyConnection, setSpotifyUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const urlUserId = searchParams.get('id');
  
  // Get userId from either URL or auth context
  const userId = urlUserId || user?.userId || user?.spotifyUserId;

  // Handle Spotify OAuth callback - persist user to AuthContext if needed
  useEffect(() => {
    if (urlUserId && !user) {
      // User arrived with ID in URL but no auth context - persist to AuthContext
      setSpotifyUser(urlUserId);
    }
  }, [urlUserId, user, setSpotifyUser]);

  useEffect(() => {
    if (!userId) {
      navigate('/login', { state: { from: '/profile' } });
      return;
    }
    
    // Check for Spotify connection success/error from callback
    const spotifyConnected = searchParams.get('spotify_connected');
    const error = searchParams.get('error');
    
    if (spotifyConnected === 'true') {
      setSaveStatus({ type: 'success', message: 'Spotify account connected successfully!' });
      updateSpotifyConnection?.(true);
      // Clean up URL
      navigate(`/profile?id=${userId}`, { replace: true });
    } else if (error === 'already_linked') {
      setSaveStatus({ type: 'error', message: 'This Spotify account is already linked to another user.' });
      navigate(`/profile?id=${userId}`, { replace: true });
    } else if (error === 'connection_failed') {
      setSaveStatus({ type: 'error', message: 'Failed to connect Spotify. Please try again.' });
      navigate(`/profile?id=${userId}`, { replace: true });
    }
    
    fetchProfile();
  }, [userId, navigate]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      
      // Try to fetch by Spotify ID first (for Spotify OAuth users)
      let response = await apiFetch(`/api/profile/spotify/${userId}`);
      
      // If that fails, try by user ID (for email/password users)
      if (!response.ok && user?.userId) {
        response = await apiFetch(`/api/profile/user/${user.userId}`);
      }
      
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setEditForm({ 
          username: data.username || '', 
          email: data.email || '' 
        });
      } else {
        console.error('Failed to fetch profile');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaveStatus({ type: 'loading', message: 'Saving...' });
      
      const response = await apiFetch(`/api/profile/user/${profile.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setProfile(updatedProfile);
        setEditing(false);
        setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
        setTimeout(() => setSaveStatus({ type: '', message: '' }), 3000);
      } else {
        setSaveStatus({ type: 'error', message: 'Failed to update profile' });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setSaveStatus({ type: 'error', message: 'An error occurred' });
    }
  };

  const handleDisconnect = async (serviceName) => {
    if (!window.confirm(`Are you sure you want to disconnect ${serviceName}?`)) {
      return;
    }

    try {
      const response = await apiFetch(`/api/profile/user/${profile.id}/service/${serviceName}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchProfile();
        updateSpotifyConnection?.(false);
      } else {
        console.error('Failed to disconnect service');
      }
    } catch (error) {
      console.error('Error disconnecting service:', error);
    }
  };

  const handleConnectSpotify = () => {
    // Redirect to connect-spotify endpoint with user ID
    window.location.href = `/api/connect-spotify?userId=${profile?.id || user?.userId}`;
  };

  const isSpotifyConnected = profile?.connectedServices?.some(s => s.serviceName === 'Spotify');

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="profile-content">
          <div className="profile-loading">
            <div className="loader"></div>
            <p>{t('common.loading')}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="page-container">
      <Navbar />
      <div className="profile-content">
        <div className="profile-container">
          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar-container">
              {profile?.avatarUrl ? (
                <img 
                  src={profile.avatarUrl} 
                  alt="Profile" 
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-avatar-placeholder">
                  {profile?.displayName?.charAt(0) || profile?.username?.charAt(0) || '?'}
                </div>
              )}
            </div>
            <div className="profile-header-info">
              <h1>{profile?.displayName || profile?.username}</h1>
              <p className="profile-email">{profile?.email}</p>
              <div className="profile-role-badge">
                  {profile?.role === 'PREMIUM' ? `🌟 ${t('profile.premium')}` : t('profile.freeAccount')}
              </div>
            </div>
          </div>

          {/* Status Message */}
          {saveStatus.message && (
            <div className={`status-message ${saveStatus.type}`}>
              {saveStatus.message}
            </div>
          )}

          {/* Profile Details */}
          <div className="profile-section">
            <div className="section-header">
              <h2>{t('profile.accountInfo')}</h2>
              <button 
                className="edit-button"
                onClick={() => setEditing(!editing)}
              >
                {editing ? t('common.cancel') : t('common.edit')}
              </button>
            </div>

            {editing ? (
              <div className="edit-form">
                <div className="form-group">
                  <label>{t('auth.username')}</label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                    placeholder={t('auth.usernamePlaceholder')}
                  />
                </div>
                <div className="form-group">
                  <label>{t('auth.email')}</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    placeholder={t('auth.emailPlaceholder')}
                  />
                </div>
                <button className="save-button" onClick={handleSave}>
                  {t('profile.saveChanges')}
                </button>
              </div>
            ) : (
              <div className="profile-details">
                <div className="detail-row">
                  <span className="detail-label">{t('auth.username')}</span>
                  <span className="detail-value">{profile?.username || t('profile.notSet')}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">{t('auth.email')}</span>
                  <span className="detail-value">{profile?.email || t('profile.notSet')}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">{t('profile.memberSince')}</span>
                  <span className="detail-value">
                    {profile?.createdAt 
                      ? new Date(profile.createdAt).toLocaleDateString() 
                      : t('profile.unknown')}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Connected Services */}
          <div className="profile-section">
            <h2>{t('profile.connectedServices')}</h2>
            <div className="services-list">
              {/* Spotify Service */}
              {isSpotifyConnected ? (
                profile?.connectedServices?.filter(s => s.serviceName === 'Spotify').map((service, index) => (
                <div key={index} className="service-card">
                  <div className="service-info">
                    <div className="service-icon">
                        <svg viewBox="0 0 24 24" fill="#1DB954">
                          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                        </svg>
                    </div>
                    <div className="service-details">
                      <h3>{service.serviceName}</h3>
                      <p>{service.displayName}</p>
                    </div>
                    <div className="service-status connected">
                      ✓ {t('profile.connected')}
                    </div>
                  </div>
                  <button 
                    className="disconnect-button"
                    onClick={() => handleDisconnect(service.serviceName)}
                  >
                    {t('profile.disconnect')}
                  </button>
                </div>
                ))
              ) : (
                <div className="service-card not-connected">
                  <div className="service-info">
                    <div className="service-icon">
                      <svg viewBox="0 0 24 24" fill="#1DB954">
                        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                      </svg>
                    </div>
                    <div className="service-details">
                      <h3>Spotify</h3>
                      <p>{t('profile.notConnectedRequired')}</p>
                    </div>
                    <div className="service-status">
                      {t('profile.notConnected')}
                    </div>
                  </div>
                  <button className="connect-button spotify" onClick={handleConnectSpotify}>
                    {t('profile.connectSpotify')}
                  </button>
                </div>
              )}

              {/* Placeholder for Yandex Music */}
              <div className="service-card not-connected">
                <div className="service-info">
                  <div className="service-icon yandex">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="11" fill="#FC3F1D"/>
                      <text x="12" y="17" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">Y</text>
                    </svg>
                  </div>
                  <div className="service-details">
                    <h3>Yandex Music</h3>
                    <p>{t('profile.notConnected')}</p>
                  </div>
                  <div className="service-status">
                    {t('profile.notConnected')}
                  </div>
                </div>
                <button className="connect-button">
                  {t('profile.connect')}
                </button>
              </div>
            </div>
          </div>

          {/* App Settings */}
          <div className="profile-section">
            <h2>{t('profile.appSettings')}</h2>
            <div className="profile-details">
               <div className="detail-row">
                  <span className="detail-label">{t('profile.subscriptionPlan')}</span>
                  <div className="detail-value-wrapper">
                      <span className="detail-value">
                        {profile?.role === 'PREMIUM' ? t('profile.premiumPlan') : t('profile.freeTier')}
                      </span>
                      {profile?.role !== 'PREMIUM' && (
                          <button className="upgrade-btn" onClick={() => navigate(`/premium?id=${profile?.id}&spotifyId=${userId}`)}>
                              {t('profile.goPremium')}
                          </button>
                      )}
                  </div>
                </div>
                <div className="detail-row">
                  <span className="detail-label">{t('profile.theme')}</span>
                  <span className="detail-value">{t('profile.darkMode')}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">{t('profile.notifications')}</span>
                  <span className="detail-value">{t('profile.enabled')}</span>
                </div>
            </div>
          </div>

        </div>
      </div>
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default Profile;
