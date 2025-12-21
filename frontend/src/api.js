/**
 * API utility with ngrok and Pinggy bypass headers
 * Use this instead of raw fetch() for all API calls
 */

import logger from './logger';

const defaultHeaders = {
  'ngrok-skip-browser-warning': 'true',
  'X-Pinggy-No-Screen': 'true',
};

/**
 * Get the JWT access token from localStorage
 */
function getAuthHeader() {
  const token = localStorage.getItem('soma_access_token');
  if (token) {
    return { 'Authorization': `Bearer ${token}` };
  }
  return {};
}

/**
 * Wrapper around fetch that adds bypass headers and JWT token
 * @param {string} url - The URL to fetch
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>}
 */
export async function apiFetch(url, options = {}) {
  const headers = {
    ...defaultHeaders,
    ...getAuthHeader(),
    ...options.headers,
  };
  
  // Log request (only log method and URL for clarity)
  logger.debug(`API Request: ${options.method || 'GET'} ${url}`);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });
    
    // If we get a 401, try to refresh the token
    if (response.status === 401 && !url.includes('/auth/')) {
      logger.warn(`API 401 Unauthorized: ${url}. Attempting token refresh...`);
      const refreshed = await tryRefreshToken();
      if (refreshed) {
        logger.info('Token refreshed successfully. Retrying request.');
        // Retry the original request with new token
        const newHeaders = {
          ...defaultHeaders,
          ...getAuthHeader(),
          ...options.headers,
        };
        return fetch(url, { ...options, headers: newHeaders });
      } else {
        logger.error('Token refresh failed. User logged out.');
      }
    }
    
    if (!response.ok && response.status !== 401) {
       logger.error(`API Error ${response.status}: ${url}`);
    }

    return response;
  } catch (error) {
    logger.error(`Network error: ${url}`, error);
    throw error;
  }
}

/**
 * Try to refresh the access token
 */
async function tryRefreshToken() {
  const refreshToken = localStorage.getItem('soma_refresh_token');
  if (!refreshToken) return false;

  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: {
        ...defaultHeaders,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (response.ok) {
      const data = await response.json();
      localStorage.setItem('soma_access_token', data.accessToken);
      localStorage.setItem('soma_refresh_token', data.refreshToken);
      return true;
    }
  } catch (error) {
    logger.error('Token refresh request failed:', error);
  }

  // Refresh failed, clear tokens
  localStorage.removeItem('soma_access_token');
  localStorage.removeItem('soma_refresh_token');
  localStorage.removeItem('soma_user');
  return false;
}

/**
 * GET request with bypass headers
 */
export async function apiGet(url) {
  return apiFetch(url);
}

/**
 * POST request with bypass headers and JSON body
 */
export async function apiPost(url, body) {
  return apiFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

/**
 * PUT request with bypass headers and JSON body
 */
export async function apiPut(url, body) {
  return apiFetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

/**
 * DELETE request with bypass headers
 */
export async function apiDelete(url) {
  return apiFetch(url, {
    method: 'DELETE',
  });
}

export default apiFetch;
