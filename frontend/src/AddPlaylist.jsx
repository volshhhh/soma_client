import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';
import { apiFetch } from './api';
import './AddPlaylist.css';

function AddPlaylist() {
  const { t } = useTranslation();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const userId = searchParams.get('id');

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
