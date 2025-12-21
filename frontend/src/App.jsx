import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './App.css';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatAssistant from './ChatAssistant';

function App() {
  const { t } = useTranslation();

  return (
    <div className="page-container">
      <Navbar />
      <div className="container landing-container">
        
        {/* Hero Section */}
        <div className="landing-hero">
          <div className="hero-content">
            <h1 className="hero-title">
              {t('landing.heroTitle')} <br />
              <span className="gradient-text">{t('landing.heroAccent')}</span>
            </h1>
            <p className="hero-subtitle">
              {t('landing.heroSubtitle')}
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn-cta primary">
                {t('home.getStarted')}
              </Link>
              <a href="#features" className="btn-cta secondary">
                {t('home.learnMore')}
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card music-card-1">
              <div className="card-artwork"></div>
              <div className="card-lines"></div>
            </div>
            <div className="floating-card music-card-2">
              <div className="card-artwork"></div>
              <div className="card-lines"></div>
            </div>
            <div className="connection-line"></div>
          </div>
        </div>

        {/* Process Section */}
        <div id="features" className="process-section">
          <h2 className="section-title">{t('landing.sectionTitle')}</h2>
          
          <div className="process-grid">
            {/* Transfer Card */}
            <div className="process-card">
              <div className="process-icon transfer-icon">
                <div className="transfer-arrow"></div>
                <div className="transfer-dots">
                  <span></span><span></span><span></span>
                </div>
              </div>
              <h3>{t('landing.features.smartTransfer')}</h3>
              <p>{t('landing.features.smartTransferDesc')}</p>
            </div>

            {/* Statistics Card */}
            <div className="process-card">
              <div className="process-icon stats-icon">
                <div className="bar-graph">
                  <div className="bar"></div>
                  <div className="bar"></div>
                  <div className="bar"></div>
                  <div className="bar"></div>
                </div>
              </div>
              <h3>{t('landing.features.analytics')}</h3>
              <p>{t('landing.features.analyticsDesc')}</p>
            </div>

            {/* AI Assistant Card */}
            <div className="process-card">
              <div className="process-icon chat-icon">
                <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: '40px', height: '40px', color: '#1DB954' }}>
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                  <path d="M14 6h-4c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 4h-4V8h4v2z"/>
                </svg>
              </div>
              <h3>{t('landing.features.aiAssistant')}</h3>
              <p>{t('landing.features.aiAssistantDesc')}</p>
            </div>
          </div>
        </div>

        {/* Steps Section */}
        <div className="steps-section">
          <h2 className="section-title">{t('landing.howItWorks')}</h2>
          <div className="steps-container">
            <div className="step-item">
              <div className="step-number">1</div>
              <h4>{t('landing.steps.step1Title')}</h4>
              <p>{t('landing.steps.step1Desc')}</p>
            </div>
            <div className="step-line"></div>
            <div className="step-item">
              <div className="step-number">2</div>
              <h4>{t('landing.steps.step2Title')}</h4>
              <p>{t('landing.steps.step2Desc')}</p>
            </div>
            <div className="step-line"></div>
            <div className="step-item">
              <div className="step-number">3</div>
              <h4>{t('landing.steps.step3Title')}</h4>
              <p>{t('landing.steps.step3Desc')}</p>
            </div>
          </div>
        </div>

      </div>
      <Footer />
      <ChatAssistant />
    </div>
  );
}

export default App;
