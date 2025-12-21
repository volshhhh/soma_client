import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

function ProtectedRoute({ children }) {
  const location = useLocation();
  const { user, loading } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const urlUserId = searchParams.get('id');

  // Show loading while checking auth state
  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="loader" style={{ width: '48px', height: '48px', border: '4px solid rgba(29, 185, 84, 0.2)', borderTopColor: '#1DB954', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  // Check if user is authenticated via JWT or has a URL user ID (for Spotify OAuth flow)
  const isAuthenticated = user || urlUserId;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}

export default ProtectedRoute;
