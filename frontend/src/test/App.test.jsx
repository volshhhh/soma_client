import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../App';

describe('App', () => {
  const renderApp = () => {
    return render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );
  };

  it('should render welcome heading', () => {
    renderApp();
    
    expect(screen.getByText('Welcome to Spotify Transfer App')).toBeInTheDocument();
  });

  it('should render features section', () => {
    renderApp();
    
    expect(screen.getByText('Features:')).toBeInTheDocument();
    expect(screen.getByText(/Transfer YM playlists to Spotify/)).toBeInTheDocument();
    expect(screen.getByText(/Fast and reliable song matching/)).toBeInTheDocument();
  });

  it('should render how it works section', () => {
    renderApp();
    
    expect(screen.getByText('How it works:')).toBeInTheDocument();
    expect(screen.getByText('Login with your Spotify account')).toBeInTheDocument();
  });

  it('should render get started button', () => {
    renderApp();
    
    const button = screen.getByText('Get Started Now');
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute('href', '/login');
  });

  it('should render ChatAssistant component', () => {
    renderApp();
    
    // ChatAssistant renders a button to open chat
    const chatButton = screen.getByRole('button', { name: /open chat/i });
    expect(chatButton).toBeInTheDocument();
  });

  it('should render Navbar and Footer', () => {
    renderApp();
    
    // Navbar has navigation links
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    
    // Footer should be present (check for common footer elements)
    expect(document.querySelector('.page-container')).toBeInTheDocument();
  });
});


