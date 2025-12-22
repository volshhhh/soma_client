import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from './AuthContext';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';
import { apiFetch } from './api';
import './Statistics.css';

function Statistics() {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('medium_term');
  const [activeTab, setActiveTab] = useState('overview');
  const [spotifyConnected, setSpotifyConnected] = useState(true); // Assume connected until proven otherwise
  const [internalUserId, setInternalUserId] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user, setSpotifyUser } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const urlUserId = searchParams.get('id');
  const userId = urlUserId || user?.spotifyUserId || user?.userId;

  // Handle Spotify OAuth callback - persist user to AuthContext if needed
  useEffect(() => {
    if (urlUserId && !user) {
      setSpotifyUser(urlUserId);
    }
  }, [urlUserId, user, setSpotifyUser]);

  useEffect(() => {
    if (!userId) {
      navigate('/login', { state: { from: '/statistics' } });
      return;
    }
    
    fetchStats();
    fetchHistory();
  }, [userId, timeRange, navigate]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiFetch(`/api/stats/${userId}?timeRange=${timeRange}`);
      
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setSpotifyConnected(true);
      } else if (response.status === 404 || response.status === 400) {
        // User not found in Spotify - they need to connect Spotify
        setSpotifyConnected(false);
        // Try to get the internal user ID for connecting Spotify
        if (user?.userId) {
          setInternalUserId(user.userId);
        }
      } else {
        console.error('Failed to fetch stats');
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      setSpotifyConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
        const response = await apiFetch(`/api/stats/${userId}/history`);
        if (response.ok) {
            setHistory(await response.json());
        }
    } catch (e) {
        console.error("Error fetching history", e);
    }
  };

  const handleConnectSpotify = () => {
    // Redirect to connect-spotify endpoint with user ID
    const userIdForConnect = internalUserId || user?.userId || userId;
    window.location.href = `/api/connect-spotify?userId=${userIdForConnect}`;
  };

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString();
  };

  const getTimeRangeLabel = (range) => {
    switch (range) {
      case 'short_term': return t('statistics.timeRange.short');
      case 'medium_term': return t('statistics.timeRange.medium');
      case 'long_term': return t('statistics.timeRange.long');
      default: return t('statistics.timeRange.medium');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="stats-content">
          <div className="stats-loading">
            <div className="loader"></div>
            <p>{t('statistics.loadingStats')}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Show Connect Spotify prompt if Spotify is not connected
  if (!spotifyConnected) {
    return (
      <div className="page-container">
        <Navbar />
        <div className="stats-content">
          <div className="connect-spotify-prompt">
            <div className="prompt-icon">
              <svg viewBox="0 0 24 24" fill="#1DB954" width="80" height="80">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
            </div>
            <h2>{t('statistics.connectSpotifyTitle', 'Connect Spotify to View Statistics')}</h2>
            <p>{t('statistics.connectSpotifyDesc', 'To view your music statistics, top artists, tracks, and genres, you need to connect your Spotify account.')}</p>
            <div className="prompt-features">
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>{t('statistics.feature1', 'See your top artists and tracks')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>{t('statistics.feature2', 'Discover your favorite genres')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-check">✓</span>
                <span>{t('statistics.feature3', 'Track your listening history')}</span>
              </div>
            </div>
            <button onClick={handleConnectSpotify} className="connect-spotify-btn">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              {t('statistics.connectSpotifyBtn', 'Connect Spotify')}
            </button>
            <Link to={`/profile?id=${userId}`} className="back-to-profile-link">
              {t('statistics.orGoToProfile', 'Or go to your Profile to manage connections')}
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
      <Navbar />
      <div className="stats-content">
        <div className="stats-container">
          {/* Header */}
          <div className="stats-header">
            <h1>{t('statistics.yourMusicStats')}</h1>
            <div className="time-range-selector">
              {['short_term', 'medium_term', 'long_term'].map((range) => (
                <button
                  key={range}
                  className={`time-range-btn ${timeRange === range ? 'active' : ''}`}
                  onClick={() => setTimeRange(range)}
                >
                  {getTimeRangeLabel(range)}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats Cards */}
          {stats?.listeningStats && (
            <div className="quick-stats">
              <div className="stat-card">
                <div className="stat-icon">🎵</div>
                <div className="stat-info">
                  <span className="stat-value">{stats.listeningStats.totalSavedTracks}</span>
                  <span className="stat-label">{t('statistics.savedTracks')}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-info">
                  <span className="stat-value">{stats.listeningStats.totalPlaylists}</span>
                  <span className="stat-label">{t('statistics.playlists')}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🎤</div>
                <div className="stat-info">
                  <span className="stat-value">{stats.listeningStats.totalFollowedArtists}</span>
                  <span className="stat-label">{t('statistics.following')}</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <span className="stat-value">{stats.listeningStats.averageTrackPopularity}%</span>
                  <span className="stat-label">{t('statistics.avgPopularity')}</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              {t('statistics.overview')}
            </button>
            <button 
              className={`tab ${activeTab === 'artists' ? 'active' : ''}`}
              onClick={() => setActiveTab('artists')}
            >
              {t('statistics.topArtists')}
            </button>
            <button 
              className={`tab ${activeTab === 'tracks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tracks')}
            >
              {t('statistics.topTracks')}
            </button>
            <button 
              className={`tab ${activeTab === 'genres' ? 'active' : ''}`}
              onClick={() => setActiveTab('genres')}
            >
              {t('statistics.genres')}
            </button>
            <button 
              className={`tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              {t('statistics.transferHistory')}
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'overview' && (
              <div className="overview-grid">
                {/* Top 5 Artists */}
                <div className="overview-section">
                  <h3>{t('statistics.topArtists')}</h3>
                  <div className="overview-list">
                    {stats?.topArtists?.slice(0, 5).map((artist) => (
                      <div key={artist.id} className="overview-item">
                        <span className="item-rank">#{artist.rank}</span>
                        <img 
                          src={artist.imageUrl || '/default-artist.png'} 
                          alt={artist.name}
                          className="item-image"
                        />
                        <div className="item-info">
                          <span className="item-name">{artist.name}</span>
                          <span className="item-meta">{artist.popularity}% popularity</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top 5 Tracks */}
                <div className="overview-section">
                  <h3>Top Tracks</h3>
                  <div className="overview-list">
                    {stats?.topTracks?.slice(0, 5).map((track) => (
                      <div key={track.id} className="overview-item">
                        <span className="item-rank">#{track.rank}</span>
                        <img 
                          src={track.albumImageUrl || '/default-album.png'} 
                          alt={track.name}
                          className="item-image"
                        />
                        <div className="item-info">
                          <span className="item-name">{track.name}</span>
                          <span className="item-meta">{track.artistName}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Genres */}
                <div className="overview-section genres-overview">
                  <h3>Top Genres</h3>
                  <div className="genres-chart">
                    {stats?.topGenres?.slice(0, 6).map((genre, index) => (
                      <div key={genre.genre} className="genre-bar-container">
                        <div className="genre-label">{genre.genre}</div>
                        <div className="genre-bar-wrapper">
                          <div 
                            className="genre-bar"
                            style={{ 
                              width: `${genre.percentage}%`,
                              animationDelay: `${index * 0.1}s`
                            }}
                          />
                        </div>
                        <span className="genre-percentage">{genre.percentage.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'artists' && (
              <div className="full-list">
                {stats?.topArtists?.map((artist) => (
                  <div key={artist.id} className="list-item artist-item">
                    <span className="item-rank large">#{artist.rank}</span>
                    <img 
                      src={artist.imageUrl || '/default-artist.png'} 
                      alt={artist.name}
                      className="item-image large"
                    />
                    <div className="item-details">
                      <span className="item-name">{artist.name}</span>
                      <span className="item-genres">
                        {artist.genres?.slice(0, 3).join(' • ')}
                      </span>
                    </div>
                    <div className="item-popularity">
                      <div className="popularity-bar">
                        <div 
                          className="popularity-fill"
                          style={{ width: `${artist.popularity}%` }}
                        />
                      </div>
                      <span>{artist.popularity}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'tracks' && (
              <div className="full-list">
                {stats?.topTracks?.map((track) => (
                  <div key={track.id} className="list-item track-item">
                    <span className="item-rank large">#{track.rank}</span>
                    <img 
                      src={track.albumImageUrl || '/default-album.png'} 
                      alt={track.name}
                      className="item-image large"
                    />
                    <div className="item-details">
                      <span className="item-name">{track.name}</span>
                      <span className="item-artist">{track.artistName}</span>
                      <span className="item-album">{track.albumName}</span>
                    </div>
                    <div className="item-duration">
                      {formatDuration(track.durationMs)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'genres' && (
              <div className="genres-full">
                <div className="genres-grid">
                  {stats?.topGenres?.map((genre, index) => (
                    <div 
                      key={genre.genre} 
                      className="genre-card"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <div className="genre-card-content">
                        <span className="genre-name">{genre.genre}</span>
                        <span className="genre-count">{genre.count} artists</span>
                        <div className="genre-progress">
                          <div 
                            className="genre-progress-fill"
                            style={{ width: `${genre.percentage}%` }}
                          />
                        </div>
                        <span className="genre-percent">{genre.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="history-section">
                {history.length === 0 ? (
                  <div className="no-history">
                    <div className="no-history-icon">📦</div>
                    <h3>No transfers yet</h3>
                    <p>Your playlist transfers will appear here</p>
                  </div>
                ) : (
                  <div className="history-grid">
                    {history.map((item, index) => (
                      <div 
                        key={item.id} 
                        className="history-card"
                        style={{ animationDelay: `${index * 0.08}s` }}
                      >
                        <div className="history-card-header">
                          <div className="history-platforms">
                            <div className="platform-icon yandex" title="Yandex Music">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2 0V4.07c3.95.49 7 3.85 7 7.93s-3.05 7.44-7 7.93z"/>
                              </svg>
                            </div>
                            <div className="platform-arrow">→</div>
                            <div className="platform-icon spotify" title="Spotify">
                              <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                              </svg>
                            </div>
                          </div>
                          <span className={`history-status ${item.status.toLowerCase()}`}>
                            {item.status === 'COMPLETED' && <span className="status-dot"></span>}
                            {item.status === 'PENDING' && <span className="status-spinner"></span>}
                            {item.status === 'FAILED' && <span className="status-x">×</span>}
                            {item.status}
                          </span>
                        </div>
                        
                        <div className="history-card-body">
                          <div className="history-stat">
                            <span className="history-stat-value">{item.trackCount || 0}</span>
                            <span className="history-stat-label">tracks transferred</span>
                          </div>
                          <div className="history-date">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="date-icon">
                              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                            </svg>
                            <span>{formatDate(item.createdAt)}</span>
                          </div>
                        </div>
                        
                        <div className="history-card-footer">
                          <a 
                            href={item.yandexPlaylistLink} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="history-link source"
                          >
                            <span>View Source</span>
                            <svg viewBox="0 0 24 24" fill="currentColor" className="link-icon">
                              <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
                            </svg>
                          </a>
                          {item.spotifyPlaylistLink && (
                            <a 
                              href={item.spotifyPlaylistLink} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="history-link spotify"
                            >
                              <span>Open in Spotify</span>
                              <svg viewBox="0 0 24 24" fill="currentColor" className="link-icon">
                                <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
                              </svg>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default Statistics;
