const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const ACCESS_TOKEN_KEY = 'erp_access_token';
const REFRESH_TOKEN_KEY = 'erp_refresh_token';

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const setTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

let refreshPromise = null;

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const storedRefresh = getRefreshToken();
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
      });

      if (!response.ok) {
        clearTokens();
        throw new Error('Session expired. Please log in again.');
      }

      const payload = await response.json();
      if (payload?.data?.accessToken) {
        setTokens({
          accessToken: payload.data.accessToken,
          refreshToken: payload.data.refreshToken,
        });
      }
      return payload?.data?.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

const buildQueryString = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

export const apiRequest = async (endpoint, options = {}, _retried = false) => {
  const { method = 'GET', body, params, headers = {}, skipAuth = false } = options;
  const token = getAccessToken();

  const finalHeaders = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const url = `${API_BASE_URL}${endpoint}${buildQueryString(params)}`;

  const response = await fetch(url, {
    method,
    credentials: 'include',
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Automatically refresh access token once if expired
  if (response.status === 401 && !skipAuth && !_retried && !endpoint.startsWith('/auth/login')) {
    try {
      await refreshAccessToken();
      return apiRequest(endpoint, options, true);
    } catch {
      clearTokens();
    }
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const error = new Error(payload?.message || `Request failed (${response.status})`);
    error.status = response.status;
    error.code = payload?.code || 'REQUEST_FAILED';
    error.errors = payload?.errors || null;
    throw error;
  }

  return payload;
};

export const api = {
  get: (endpoint, params, options) => apiRequest(endpoint, { ...options, method: 'GET', params }),
  post: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: 'POST', body }),
  patch: (endpoint, body, options) => apiRequest(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options) => apiRequest(endpoint, { ...options, method: 'DELETE' }),
};
