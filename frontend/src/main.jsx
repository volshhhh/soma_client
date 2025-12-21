import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './styles/index.scss';
import './i18n';

import { AuthProvider } from './AuthContext';
import ProtectedRoute from './ProtectedRoute';
import App from './App';
import Login from './Login';
import Register from './Register';
import AddPlaylist from './AddPlaylist';
import Home from './Home';
import Profile from './Profile';
import Statistics from './Statistics';
import Premium from './Premium';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/home',
    element: (
      <ProtectedRoute>
        <Home />
      </ProtectedRoute>
    ),
  },
  {
    path: '/add-playlist',
    element: (
      <ProtectedRoute>
        <AddPlaylist />
      </ProtectedRoute>
    ),
  },
  {
    path: '/profile',
    element: (
      <ProtectedRoute>
        <Profile />
      </ProtectedRoute>
    ),
  },
  {
    path: '/statistics',
    element: (
      <ProtectedRoute>
        <Statistics />
      </ProtectedRoute>
    ),
  },
  {
    path: '/premium',
    element: (
      <ProtectedRoute>
        <Premium />
      </ProtectedRoute>
    ),
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
    <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
