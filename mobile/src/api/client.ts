import axios from 'axios';
import { API_URL } from '@/constants/config';
import { getStoredToken, clearSession } from '@/utils/tokenStorage';

export const apiClient = axios.create({ baseURL: API_URL, timeout: 20000 });

apiClient.interceptors.request.use(async (config) => {
  const token = await getStoredToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized 401 handling: session expired/invalid -> wipe local session so the
// AuthContext consumer can redirect to the login flow on next render.
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await clearSession();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  // Non-network errors (file system, permissions, etc.) were previously swallowed here,
  // always showing the generic fallback instead of the real reason.
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
