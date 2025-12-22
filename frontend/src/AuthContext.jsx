import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiPost } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('soma_user');
    const accessToken = localStorage.getItem('soma_access_token');
    
    if (storedUser && accessToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse stored user:', e);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await apiPost('/api/auth/login', { email, password });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }
    
    localStorage.setItem('soma_access_token', data.accessToken);
    localStorage.setItem('soma_refresh_token', data.refreshToken);
    localStorage.setItem('soma_user', JSON.stringify({
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      hasSpotifyConnected: data.hasSpotifyConnected
    }));
    
    setUser({
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      hasSpotifyConnected: data.hasSpotifyConnected
    });
    
    return data;
  }, []);

  const register = useCallback(async (username, email, password) => {
    const response = await apiPost('/api/auth/register', { username, email, password });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }
    
    localStorage.setItem('soma_access_token', data.accessToken);
    localStorage.setItem('soma_refresh_token', data.refreshToken);
    localStorage.setItem('soma_user', JSON.stringify({
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      hasSpotifyConnected: data.hasSpotifyConnected
    }));
    
    setUser({
      userId: data.userId,
      username: data.username,
      email: data.email,
      role: data.role,
      hasSpotifyConnected: data.hasSpotifyConnected
    });
    
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('soma_access_token');
    localStorage.removeItem('soma_refresh_token');
    localStorage.removeItem('soma_user');
    setUser(null);
  }, []);

  const refreshToken = useCallback(async () => {
    const refreshTokenValue = localStorage.getItem('soma_refresh_token');
    if (!refreshTokenValue) {
      logout();
      return false;
    }

    try {
      const response = await apiPost('/api/auth/refresh', { refreshToken: refreshTokenValue });
      const data = await response.json();
      
      if (!response.ok) {
        logout();
        return false;
      }
      
      localStorage.setItem('soma_access_token', data.accessToken);
      localStorage.setItem('soma_refresh_token', data.refreshToken);
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      return false;
    }
  }, [logout]);

  const getAccessToken = useCallback(() => {
    return localStorage.getItem('soma_access_token');
  }, []);

  const updateSpotifyConnection = useCallback((connected) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, hasSpotifyConnected: connected };
      localStorage.setItem('soma_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Handle Spotify-only login (from OAuth callback)
  const setSpotifyUser = useCallback((spotifyUserId) => {
    // For Spotify-only users, we store the spotify ID in localStorage
    // They don't have JWT tokens but we still persist their session
    const spotifyUserData = {
      spotifyUserId,
      hasSpotifyConnected: true,
      isSpotifyOnlyUser: true
    };
    
    // Persist to localStorage so the session survives page refreshes
    localStorage.setItem('soma_user', JSON.stringify(spotifyUserData));
    
    setUser(spotifyUserData);
  }, []);

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    refreshToken,
    getAccessToken,
    updateSpotifyConnection,
    setSpotifyUser,
    isAuthenticated: !!user,
    hasSpotifyConnected: user?.hasSpotifyConnected || false
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

