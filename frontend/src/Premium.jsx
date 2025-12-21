import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { apiFetch } from './api';
import './Premium.css';

function Premium() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const userId = searchParams.get('id'); // Database user ID
  const spotifyId = searchParams.get('spotifyId'); // Spotify user ID for navigation
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await apiFetch(`/api/profile/user/${userId}/upgrade`, {
        method: 'POST'
      });
      if (response.ok) {
        alert('Upgrade successful! Welcome to Premium.');
        // Navigate back to profile using Spotify ID
        navigate(`/profile?id=${spotifyId || userId}`);
      } else {
        alert('Upgrade failed. Please try again.');
      }
    } catch (e) {
      console.error(e);
      alert('Error upgrading plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="premium-container">
        <div className="premium-header">
          <h1>Upgrade to Soma Premium</h1>
          <p>Unlock unlimited transfers and advanced statistics.</p>
        </div>
        
        <div className="plans-grid">
          <div className="plan-card free">
            <h3>Free</h3>
            <div className="price">$0<span>/month</span></div>
            <ul className="features">
              <li>✓ Basic Statistics</li>
              <li>✓ 1 Playlist Transfer per day</li>
              <li>✓ Standard Support</li>
            </ul>
            <button className="plan-btn secondary" disabled>Current Plan</button>
          </div>
          
          <div className="plan-card premium">
            <div className="popular-tag">Most Popular</div>
            <h3>Premium</h3>
            <div className="price">$4.99<span>/month</span></div>
            <ul className="features">
              <li>✓ Advanced Analytics</li>
              <li>✓ Unlimited Transfers</li>
              <li>✓ Priority Support</li>
              <li>✓ Faster Processing</li>
            </ul>
            <button 
                className="plan-btn primary" 
                onClick={handleUpgrade}
                disabled={loading}
            >
                {loading ? 'Processing...' : 'Subscribe Now'}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Premium;
