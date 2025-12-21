# Soma Client (Frontend)

Soma is a modern web application for transferring playlists between music services (Yandex Music -> Spotify) and visualizing listening statistics.

## Features

- **Playlist Transfer**: Seamlessly transfer playlists from Yandex Music to Spotify.
- **Statistics**: Visualize your top artists, tracks, and genres.
- **Transfer History**: Track your past transfers.
- **AI Assistant**: Built-in chat assistant for help and navigation.
- **Profile Management**: Manage connected services and settings.
- **Premium Mock**: Example of premium subscription flow.

## Tech Stack

- **React**: UI library
- **Vite**: Build tool
- **SASS**: Styling
- **React Router**: Navigation
- **Vitest**: Testing

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Run Tests**
   ```bash
   npm test
   ```

## Configuration

- `vite.config.js`: Configures proxy to backend (`/api` -> `/soma/api`).
