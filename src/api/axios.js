import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// In-memory access token storage (never persisted in localStorage)
let inMemoryToken = null;
let unauthorizedHandler = null;

export const setAuthToken = (token) => {
  inMemoryToken = token || null;
};

export const getAuthToken = () => inMemoryToken;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    if (inMemoryToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${inMemoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const meEndpoint = import.meta.env.VITE_AUTH_ME_ENDPOINT || '/api/auth/me';
    const loginEndpoint = import.meta.env.VITE_AUTH_LOGIN_ENDPOINT || '/api/auth/login';

    // Avoid triggering logout loop on initial /me check or failed login attempt
    if (
      status === 401 &&
      !requestUrl.includes(meEndpoint) &&
      !requestUrl.includes(loginEndpoint)
    ) {
      setAuthToken(null);
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
