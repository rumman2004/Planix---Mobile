import axios from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const PRODUCTION_API = 'https://planix-server-production.up.railway.app/api';
const BACKEND_URL = Constants.expoConfig?.extra?.apiUrl || PRODUCTION_API;

console.log('[API] Using baseURL:', BACKEND_URL);

const api = axios.create({
  baseURL: BACKEND_URL,
  withCredentials: true,
  timeout: 15000,
});

export const apiEvents = {
  onUnauthorized: null,
};

// Request interceptor: Attach token to every request
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('session_token');
    console.log('[API] Request:', config.method?.toUpperCase(), config.baseURL + config.url);
    console.log('[API] Token exists:', !!token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API] Request setup error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor: Handle expired sessions
api.interceptors.response.use(
  (response) => {
    console.log('[API] Response:', response.status, response.config.url);
    return response;
  },
  async (error) => {
    if (!error.response) {
      console.error('[API] ❌ Network Error - Could not reach server');
      console.error('[API] URL attempted:', error.config?.baseURL + error.config?.url);
      console.error('[API] Error message:', error.message);
    } else if (error.response?.status === 401) {
      console.warn('[API] Unauthorized. Clearing token.');
      await SecureStore.deleteItemAsync('session_token');
      if (apiEvents.onUnauthorized) {
        apiEvents.onUnauthorized();
      }
    } else {
      console.error(`[API] Server Error (${error.response.status}):`, error.response.data?.message || error.message);
    }
    return Promise.reject(error);
  }
);

export default api;