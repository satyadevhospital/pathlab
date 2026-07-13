import Constants from 'expo-constants';

// Prefer the build-time EXPO_PUBLIC_API_URL (set via .env), fall back to app.json's
// `extra.apiUrl` so the app still boots if no .env file is present in dev.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ||
  'http://localhost:4000/api';

export const AUTH_TOKEN_KEY = 'lab_reports_auth_token';
export const AUTH_ROLE_KEY = 'lab_reports_auth_role';
