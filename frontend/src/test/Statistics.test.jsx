import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import Statistics from '../Statistics';
import * as api from '../api';

// Mock the API module
vi.mock('../api', () => ({
  apiFetch: vi.fn(),
}));

describe('Statistics Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', () => {
    render(
      <MemoryRouter initialEntries={['/statistics?id=123']}>
        <Statistics />
      </MemoryRouter>
    );
    expect(screen.getByText(/Loading your music statistics/i)).toBeInTheDocument();
  });

  it('fetches and displays statistics', async () => {
    const mockStats = {
      listeningStats: {
        totalSavedTracks: 500,
        totalPlaylists: 10,
        totalFollowedArtists: 50,
        averageTrackPopularity: 75,
      },
      topArtists: [
        { id: '1', name: 'Artist 1', rank: 1, popularity: 80, genres: ['pop'] }
      ],
      topTracks: [],
      topGenres: []
    };

    api.apiFetch.mockImplementation((url) => {
        if (url.includes('/history')) {
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve([])
            });
        }
        return Promise.resolve({
            ok: true,
            json: () => Promise.resolve(mockStats),
        });
    });

    render(
      <MemoryRouter initialEntries={['/statistics?id=123']}>
        <Statistics />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('500')).toBeInTheDocument(); // Saved Tracks
      expect(screen.getByText('Artist 1')).toBeInTheDocument();
    });
  });

  it('displays transfer history tab', async () => {
    const mockHistory = [
        {
            id: 1,
            createdAt: '2023-01-01T12:00:00',
            yandexPlaylistLink: 'http://ya.ru',
            spotifyPlaylistLink: 'http://sp.com',
            status: 'COMPLETED',
            trackCount: 10
        }
    ];

    api.apiFetch.mockImplementation((url) => {
        if (url.includes('/history')) {
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockHistory)
            });
        }
        return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({}),
        });
    });

    render(
      <MemoryRouter initialEntries={['/statistics?id=123']}>
        <Statistics />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument());

    const historyTab = screen.getByText('Transfer History');
    fireEvent.click(historyTab);

    await waitFor(() => {
        expect(screen.getByText('COMPLETED')).toBeInTheDocument();
        expect(screen.getByText('10')).toBeInTheDocument();
    });
  });
});

