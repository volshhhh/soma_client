import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import Navbar from '../Navbar';

describe('Navbar', () => {
  const renderWithRouter = (ui, { route = '/' } = {}) => {
    window.history.pushState({}, 'Test page', route);
    return render(ui, { wrapper: BrowserRouter });
  };

  it('should render navigation links', () => {
    renderWithRouter(<Navbar />);
    
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Add Playlist')).toBeInTheDocument();
    expect(screen.getByText('Statistics')).toBeInTheDocument();
  });

  it('should show Login link when user is not authenticated', () => {
    renderWithRouter(<Navbar />);
    
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
  });

  it('should show Logout and Profile links when user is authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/home?id=user123']}>
        <Navbar />
      </MemoryRouter>
    );
    
    expect(screen.getByText('Logout')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.queryByText('Login')).not.toBeInTheDocument();
  });

  it('should append user id to navigation links when authenticated', () => {
    render(
      <MemoryRouter initialEntries={['/home?id=user123']}>
        <Navbar />
      </MemoryRouter>
    );
    
    const homeLink = screen.getByText('Home');
    expect(homeLink.closest('a')).toHaveAttribute('href', '/home?id=user123');
  });

  it('should render logo', () => {
    renderWithRouter(<Navbar />);
    
    const logo = screen.getByAltText('YtS Logo');
    expect(logo).toBeInTheDocument();
  });
});


