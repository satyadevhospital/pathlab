import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTH_ROLE_KEY, AUTH_TOKEN_KEY } from '@/constants/config';

export type Role = 'admin' | 'patient';

// expo-secure-store has no web implementation. AsyncStorage is a reasonable web
// fallback for local dev/preview; native builds keep using the OS keystore via
// SecureStore, which is what you want for a real device.
export async function saveSession(token: string, role: Role) {
  if (Platform.OS === 'web') {
    await AsyncStorage.multiSet([
      [AUTH_TOKEN_KEY, token],
      [AUTH_ROLE_KEY, role],
    ]);
    return;
  }
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
  await SecureStore.setItemAsync(AUTH_ROLE_KEY, role);
}

export async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === 'web') return AsyncStorage.getItem(AUTH_TOKEN_KEY);
  return SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

export async function getStoredRole(): Promise<Role | null> {
  if (Platform.OS === 'web') return (await AsyncStorage.getItem(AUTH_ROLE_KEY)) as Role | null;
  return (await SecureStore.getItemAsync(AUTH_ROLE_KEY)) as Role | null;
}

export async function clearSession() {
  if (Platform.OS === 'web') {
    await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_ROLE_KEY]);
    return;
  }
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(AUTH_ROLE_KEY);
}
