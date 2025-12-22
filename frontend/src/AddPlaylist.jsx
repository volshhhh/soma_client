import { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';
import { apiFetch } from './api';
import './AddPlaylist.css';

function AddPlaylist() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, setSpotifyUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const urlUserId = searchParams.get('id');
  const userId = urlUserId || user?.spotifyUserId || user?.userId;

  const [spotifyConnected, setSpotifyConnected] = useState(true);
  const [checkingSpotify, setCheckingSpotify] = useState(true);

  // Handle Spotify OAuth callback - persist user to AuthContext if needed
  useEffect(() => {
    if (urlUserId && !user) {
      setSpotifyUser(urlUserId);
    }
  }, [urlUserId, user, setSpotifyUser]);

  // Check if user has Spotify connected
  useEffect(() => {
    if (!userId) return;
    
    const checkSpotifyConnection = async () => {
      try {
        // Try to get user avatar - if it works, Spotify is connected
        const response = await apiFetch(`/api/user-avatar?id=${userId}`);
        const avatarUrl = await response.text();
        // If we get an avatar URL or empty string (no avatar but connected), Spotify is connected
        // If we get an error message, they're not connected
        setSpotifyConnected(!avatarUrl.startsWith('Error') && !avatarUrl.includes('not found'));
      } catch (error) {
        // For Spotify-only users (OAuth login), they're already connected
        // Check if the userId looks like a Spotify ID (not numeric)
        const isSpotifyId = isNaN(parseInt(userId));
        setSpotifyConnected(isSpotifyId || user?.hasSpotifyConnected || user?.isSpotifyOnlyUser);
      } finally {
        setCheckingSpotify(false);
      }
    };
    
    checkSpotifyConnection();
  }, [userId, user]);

  const handleConnectSpotify = () => {
    const userIdForConnect = user?.userId || userId;
    window.location.href = `/api/connect-spotify?userId=${userIdForConnect}`;
  };

  const [playlistName, setPlaylistName] = useState('');
  const [playlistLink, setPlaylistLink] = useState('');

  const [yandexLink, setYandexLink] = useState('');
  const [existingSpotifyLink, setExistingSpotifyLink] = useState('');

  const [showFormats, setShowFormats] = useState(false);

  const [transferResult, setTransferResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tracksTransferred, setTracksTransferred] = useState(0);
  const [totalTracks, setTotalTracks] = useState(0);
  
  const progressInterval = useRef(null);

  const pollProgress = (transferId) => {
    // Clear any existing interval
    if (progressInterval.current) clearInterval(progressInterval.current);
    
    setLoading(true);
    setShowOverlay(true);
    setProgress(0);
    setTracksTransferred(0);
    setTotalTracks(0);

    progressInterval.current = setInterval(() => {
      apiFetch(`/api/transfer/${transferId}/progress`)
        .then(res => {
            if (!res.ok) throw new Error("Failed to poll progress");
            return res.json();
        })
        .then(data => {
            if (data.trackCount) {
               setTotalTracks(data.trackCount);
               setTracksTransferred(data.transferredCount || 0);
               const percentage = (data.transferredCount / data.trackCount) * 100;
               setProgress(Math.min(percentage, 99)); // Cap at 99 until COMPLETED
            }
            
            if (data.status === 'COMPLETED') {
                clearInterval(progressInterval.current);
                setLoading(false);
                setProgress(100);
                setTracksTransferred(data.trackCount);
                setTransferResult({ 
                    success: true, 
                    message: t('playlist.transferComplete'), 
                    trackCount: data.trackCount, 
                    spotifyLink: data.spotifyPlaylistLink 
                });
            } else if (data.status === 'FAILED') {
                clearInterval(progressInterval.current);
                setLoading(false);
                setTransferResult({ success: false, message: data.errorMessage || t('playlist.transferFailed') });
            }
        })
        .catch(err => {
            console.error(err);
            // Don't stop polling immediately on one error, but maybe log it
        });
    }, 1000);
  };

  const handleSubmitNewPlaylist = (e) => {
    e.preventDefault();
    if (!playlistName.trim() || !playlistLink.trim()) {
      setTransferResult({ success: false, message: t('playlist.errors.fillAllFields') });
      setShowOverlay(true);
      return;
    }
    
    setLoading(true);
    setShowOverlay(true);
    setTransferResult(null);

    apiFetch(
      `/api/add-playlist?playlistName=${encodeURIComponent(playlistName)}&playlistLink=${encodeURIComponent(
        playlistLink
      )}&userId=${userId}`,
      { method: 'POST' }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.transferId) {
            pollProgress(data.transferId);
        } else {
            setLoading(false);
            setTransferResult({ success: false, message: data.message || t('playlist.errors.startFailed') });
        }
      })
      .catch((error) => {
        setLoading(false);
        setTransferResult({ success: false, message: t('playlist.errors.genericFailed') });
        console.error(error);
      });
  };

  const handleAddToExisting = (e) => {
    e.preventDefault();
    if (!yandexLink.trim() || !existingSpotifyLink.trim()) {
      setTransferResult({ success: false, message: t('playlist.errors.fillExistingFields') });
      setShowOverlay(true);
      return;
    }
    
    setLoading(true);
    setShowOverlay(true);
    setTransferResult(null);

    apiFetch(
      `/api/add-to-existing?yandexLink=${encodeURIComponent(yandexLink)}&spotifyLink=${encodeURIComponent(
        existingSpotifyLink
      )}&userId=${userId}`,
      { method: 'POST' }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.transferId) {
            pollProgress(data.transferId);
        } else {
            setLoading(false);
            setTransferResult({ success: false, message: data.message || t('playlist.errors.startFailed') });
        }
      })
      .catch((error) => {
        setLoading(false);
        setTransferResult({ success: false, message: t('playlist.errors.existingFailed') });
        console.error(error);
      });
  };

  const closeOverlay = () => {
    setShowOverlay(false);
    setProgress(0);
    setTransferResult(null);
    if (progressInterval.current) clearInterval(progressInterval.current);
  };
  
  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
        if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, []);

  // Show loading while checking Spotify connection
  if (checkingSpotify) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="add-song-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
          <div className="loader"></div>
        </div>
        <Footer />
      </div>
    );
  }

  // Show Connect Spotify prompt if not connected
  if (!spotifyConnected) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="add-song-container">
          <div className="connect-spotify-prompt" style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div className="prompt-icon" style={{ marginBottom: '24px' }}>
              <svg viewBox="0 0 24 24" fill="#1DB954" width="80" height="80">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
            <h2 style={{ color: '#fff', fontSize: '1.75rem', marginBottom: '16px' }}>
              {t('playlist.connectSpotifyTitle', 'Connect Spotify to Transfer Playlists')}
            </h2>
            <p style={{ color: '#b0b0b0', maxWidth: '450px', margin: '0 auto 32px', lineHeight: '1.6' }}>
              {t('playlist.connectSpotifyDesc', 'To transfer playlists from Yandex Music to Spotify, you need to connect your Spotify account first.')}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px', textAlign: 'left', maxWidth: '300px', margin: '0 auto 32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#b0b0b0' }}>
                <span style={{ color: '#1DB954', fontWeight: 'bold' }}>✓</span>
                <span>{t('playlist.feature1', 'Create new Spotify playlists')}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#b0b0b0' }}>
                <span style={{ color: '#1DB954', fontWeight: 'bold' }}>✓</span>
                <span>{t('playlist.feature2', 'Add to existing playlists')}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#b0b0b0' }}>
                <span style={{ color: '#1DB954', fontWeight: 'bold' }}>✓</span>
                <span>{t('playlist.feature3', 'Track transfer progress')}</span>
              </div>
            </div>
            <button 
              onClick={handleConnectSpotify} 
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                background: 'linear-gradient(135deg, #1DB954 0%, #1ed760 100%)',
                color: '#000',
                border: 'none',
                padding: '16px 40px',
                fontSize: '1.1rem',
                fontWeight: '600',
                borderRadius: '50px',
                cursor: 'pointer',
                boxShadow: '0 4px 20px rgba(29, 185, 84, 0.3)'
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              {t('playlist.connectSpotifyBtn', 'Connect Spotify')}
            </button>
            <Link 
              to={`/profile?id=${userId}`} 
              style={{ display: 'block', marginTop: '24px', color: '#888', fontSize: '0.9rem', textDecoration: 'none' }}
            >
              {t('playlist.orGoToProfile', 'Or go to your Profile to manage connections')}
            </Link>
          </div>
        </div>
        <Footer />
        <ChatAssistant />
      </div>
    );
  }

  return (
    <div className="page-container">
      {showOverlay && (
      <div className="overlay">
        <div className="overlay-content">
          {loading ? (
            <div className="progress-container">
               <h3>{t('playlist.transferring')}</h3>
               <div className="progress-bar-wrapper">
                 <div className="progress-bar" style={{ width: `${progress}%` }}></div>
               </div>
               <p className="progress-text">{Math.round(progress)}%</p>
               <p className="track-progress">
                   {t('playlist.overlay.tracksTransferred', { current: tracksTransferred, total: totalTracks || '?' })}
               </p>
               <p className="loading-hint">{t('playlist.overlay.processing')}</p>
            </div>
          ) : (
            <div className="result-container">
               {transferResult?.success ? (
                   <div className="success-content">
                       <div className="success-icon">✓</div>
                       <h3>{t('playlist.transferComplete')}</h3>
                       <p className="success-stats">
                           {t('playlist.overlay.successStats', { count: transferResult.trackCount })}
                       </p>
                       <p>{transferResult.message}</p>
                       {transferResult.spotifyLink && (
                           <a href={transferResult.spotifyLink} target="_blank" rel="noopener noreferrer" className="spotify-btn">
                               {t('playlist.buttons.openSpotify')}
                           </a>
                       )}
                   </div>
               ) : (
                   <div className="error-content">
                       <div className="error-icon">✕</div>
                       <h3>{t('playlist.transferFailed')}</h3>
                       <p>{transferResult?.message || t('errors.serverError')}</p>
                   </div>
               )}
               <button onClick={closeOverlay} className="close-btn">{t('playlist.buttons.close')}</button>
            </div>
          )}
        </div>
      </div>
      )}
      <Navbar />
      <div className="add-song-container">
            <h2>{t('playlist.createNewTitle')}</h2>
            <div className="instructions">
              <h4>{t('playlist.instructions.title')}</h4>
              <ol>
                <li>{t('playlist.instructions.step1')}</li>
                <li>{t('playlist.instructions.step2')}</li>
                <li>{t('playlist.instructions.step3')}</li>
              </ol>
            </div>
            <form onSubmit={handleSubmitNewPlaylist}>
              <input
                type="text"
                placeholder={t('playlist.placeholders.playlistName')}
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
              />
              <input
                type="text"
                placeholder={t('playlist.placeholders.yandexLink')}
                value={playlistLink}
                onChange={(e) => setPlaylistLink(e.target.value)}
              />
              <button type="submit">{t('playlist.buttons.create')}</button>
            </form>

            <hr style={{ margin: '30px 0', width: '80%' }} />

            <h2>{t('playlist.addToExistingTitle')}</h2>
            <form onSubmit={handleAddToExisting}>
              <input
                type="text"
                placeholder={t('playlist.placeholders.yandexLink')}
                value={yandexLink}
                onChange={(e) => setYandexLink(e.target.value)}
              />
              <input
                type="text"
                placeholder={t('playlist.placeholders.spotifyLink')}
                value={existingSpotifyLink}
                onChange={(e) => setExistingSpotifyLink(e.target.value)}
              />
              <button type="submit">{t('playlist.buttons.addToExisting')}</button>
            </form>
            <div className="supported-links">
              <button 
                className="dropdown-button" 
                onClick={() => setShowFormats(!showFormats)}
              >
              {t('playlist.buttons.supportedFormats')} {showFormats ? '▲' : '▼'}
              </button>
              <div className={`formats-dropdown ${showFormats ? 'show' : ''}`}>
                <code>https://music.yandex.ru/playlist/...</code>
                <code>https://music.yandex.ru/users/.../playlists/...</code>
                <code>https://music.yandex.ru/album/...</code>
                <code>https://music.yandex.ru/artist/.../albums/...</code>
                <code>https://music.yandex.ru/label/.../albums/...</code>
                <code>https://music.yandex.ru/users/.../albums/...</code>
                <code>https://music.yandex.com/playlist/...</code>
                <code>https://music.yandex.com/users/.../playlists/...</code>
                <code>https://music.yandex.com/album/...</code>
                <code>https://music.yandex.com/artist/.../albums/...</code>
                <code>https://music.yandex.com/label/.../albums/...</code>
                <code>https://music.yandex.com/users/.../albums/...</code>
              </div>
            </div>
      </div>
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default AddPlaylist;
