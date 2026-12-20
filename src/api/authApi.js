import apiClient, { setAuthToken } from './axios';
import {
  mockGetCurrentUser,
  mockLogin,
  mockLogout,
  mockRegister,
} from './mockAuth';

const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === 'true';

export const AUTH_ENDPOINTS = {
  register: import.meta.env.VITE_AUTH_REGISTER_ENDPOINT || '/api/auth/register',
  login: import.meta.env.VITE_AUTH_LOGIN_ENDPOINT || '/api/auth/login',
  logout: import.meta.env.VITE_AUTH_LOGOUT_ENDPOINT || '/api/auth/logout',
  me: import.meta.env.VITE_AUTH_ME_ENDPOINT || '/api/auth/me',
};

/**
 * Extract a user-friendly error message from an Axios error without assuming
 * a single rigid backend error payload shape.
 */
export function extractApiErrorMessage(error, fallbackMessage = 'Request failed. Please try again.') {
  if (!error) return fallbackMessage;

  if (error.response) {
    const data = error.response.data;
    if (typeof data === 'string' && data.trim()) {
      return data;
    }
    if (data && typeof data === 'object') {
      if (typeof data.message === 'string' && data.message.trim()) return data.message;
      if (typeof data.error === 'string' && data.error.trim()) return data.error;
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        const first = data.errors[0];
        if (typeof first === 'string') return first;
        if (first?.message) return first.message;
        if (first?.msg) return first.msg;
      }
    }
    if (error.response.status === 401) {
      return 'Invalid email or password.';
    }
    if (error.response.status === 404) {
      return 'Authentication endpoint not found. Ensure the backend API is running.';
    }
    return `${fallbackMessage} (HTTP ${error.response.status})`;
  }

  if (error.request) {
    return 'Unable to reach authentication server. Please verify the backend API is running.';
  }

  return error.message || fallbackMessage;
}

/**
 * If the backend returns a token in JSON (e.g. token / accessToken) in addition
 * to or instead of an httpOnly cookie, keep it in memory for Authorization headers.
 */
function captureTokenIfPresent(data) {
  if (!data || typeof data !== 'object') return;
  const token = data.token || data.accessToken || data.access_token || data.data?.token;
  if (typeof token === 'string' && token.length > 0) {
    setAuthToken(token);
  }
}

export async function registerRequest(payload) {
  if (USE_MOCK_AUTH) {
    const data = await mockRegister(payload);
    captureTokenIfPresent(data);
    return data;
  }
  const response = await apiClient.post(AUTH_ENDPOINTS.register, payload);
  captureTokenIfPresent(response.data);
  return response.data;
}

export async function loginRequest(payload) {
  if (USE_MOCK_AUTH) {
    const data = await mockLogin(payload);
    captureTokenIfPresent(data);
    return data;
  }
  const response = await apiClient.post(AUTH_ENDPOINTS.login, payload);
  captureTokenIfPresent(response.data);
  return response.data;
}

export async function logoutRequest() {
  try {
    if (USE_MOCK_AUTH) {
      return await mockLogout();
    }
    const response = await apiClient.post(AUTH_ENDPOINTS.logout);
    return response.data;
  } finally {
    setAuthToken(null);
  }
}

export async function getCurrentUserRequest() {
  if (USE_MOCK_AUTH) {
    return mockGetCurrentUser();
  }
  const response = await apiClient.get(AUTH_ENDPOINTS.me);
  return response.data;
}
