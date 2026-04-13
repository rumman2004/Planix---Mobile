import React, { createContext, useState, useEffect } from 'react';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import api, { apiEvents } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkAuthStatus = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data?.success && response.data?.data) {
        setUser(response.data.data);
      } else {
        setUser(null);
      }
      setError(null);
    } catch (err) {
      console.warn('Auth check failed:', err.response?.data?.message || err.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDeepLink = async (event) => {
    const data = Linking.parse(event.url);
    const token = data.queryParams?.token;

    if (token) {
      console.log('[Auth] Captured token from deep link');
      await SecureStore.setItemAsync('session_token', token);
      await checkAuthStatus();
    }
  };

  useEffect(() => {
    // 1. Register auto-logout on unauthorized API calls (static import — no dynamic import bug)
    apiEvents.onUnauthorized = () => {
      setUser(null);
    };

    // 2. Initial deep link check (if app was closed)
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    // 3. Listen for deep links (if app was in background)
    const subscription = Linking.addEventListener('url', handleDeepLink);

    // 4. Initial auth check
    checkAuthStatus();

    return () => {
      subscription.remove();
      // Clean up the handler so it doesn't hold a stale setUser reference
      apiEvents.onUnauthorized = null;
    };
  }, []);

  const logout = async () => {
    try {
      await api.post('/auth/logout');
      await SecureStore.deleteItemAsync('session_token');
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Logout failed:', err);
      setError('Logout failed');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, logout, checkAuthStatus }}>
      {children}
    </AuthContext.Provider>
  );
};