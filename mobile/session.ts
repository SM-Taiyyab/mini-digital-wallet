import * as SecureStore from 'expo-secure-store';

export type SessionUser = {
  id: number;
  name: string;
  username: string;
  balance: number;
};

// Filled in after login or sign up, cleared on logout.
export const session: { token: string; user: SessionUser | null } = {
  token: '',
  user: null,
};

const KEY = 'wallet_session';

// Keep the session in memory and also on the phone, in secure storage.
export async function saveSession(token: string, user: SessionUser) {
  session.token = token;
  session.user = user;
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify({ token, user }));
  } catch (e) {
    // If saving fails, the app still works until it is closed.
  }
}

export async function clearSession() {
  session.token = '';
  session.user = null;
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch (e) {}
}

// Returns true if a saved session was found.
export async function loadSession(): Promise<boolean> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    session.token = saved.token;
    session.user = saved.user;
    return true;
  } catch (e) {
    return false;
  }
}