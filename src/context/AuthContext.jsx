import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
  extractApiErrorMessage,
} from '../api/authApi';
import { setAuthToken, setUnauthorizedHandler } from '../api/axios';

const AuthContext = createContext(null);

function extractUserFromResponse(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.user && typeof data.user === 'object') return data.user;
  if (data.data?.user && typeof data.data.user === 'object') return data.data.user;
  if (data.email || data.id || data._id || data.name) return data;
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearAuthState = useCallback(() => {
    setAuthToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const data = await getCurrentUserRequest();
        const restoredUser = extractUserFromResponse(data);
        if (isMounted && restoredUser) {
          setUser(restoredUser);
        }
      } catch {
        // Session not active or backend not available yet
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    setIsSubmitting(true);
    try {
      const data = await loginRequest({ email: email.trim(), password });
      let authenticatedUser = extractUserFromResponse(data);

      if (!authenticatedUser) {
        try {
          const meData = await getCurrentUserRequest();
          authenticatedUser = extractUserFromResponse(meData);
        } catch {
          // If /me is not implemented on backend, fall back to minimal email identity
          authenticatedUser = { email: email.trim() };
        }
      }

      setUser(authenticatedUser);
      return { success: true, user: authenticatedUser, data };
    } catch (error) {
      return {
        success: false,
        error: extractApiErrorMessage(error, 'Login failed. Please check your credentials.'),
      };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(async ({ fullName, email, password, confirmPassword }) => {
    setIsSubmitting(true);
    try {
      const data = await registerRequest({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });

      const registeredUser = extractUserFromResponse(data);
      const hasToken = Boolean(data?.token || data?.accessToken || data?.access_token || data?.data?.token);

      // If backend authenticates immediately on registration, update user state
      if (registeredUser && hasToken) {
        setUser(registeredUser);
        return { success: true, authenticated: true, user: registeredUser, data };
      }

      return {
        success: true,
        authenticated: false,
        message: data?.message || 'Account created successfully. Please sign in.',
        data,
      };
    } catch (error) {
      return {
        success: false,
        error: extractApiErrorMessage(error, 'Registration failed. Please try again.'),
      };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsSubmitting(true);
    try {
      await logoutRequest();
    } catch {
      // Clear local auth state even if the backend logout request fails
    } finally {
      clearAuthState();
      setIsSubmitting(false);
    }
  }, [clearAuthState]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isInitializing,
    isSubmitting,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
