import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Platform } from 'react-native';

import { ApiResponseError, getCurrentUserRequest, loginRequest, signupRequest } from '@/services/api';
import type { AuthGender, AuthSession, AuthUser } from '@/services/api';

const SESSION_STORAGE_KEY = 'bhonduai.auth-session';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string,
    gender: AuthGender,
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAuthSession(value: unknown): value is AuthSession {
  if (
    !isRecord(value)
    || typeof value.token !== 'string'
    || !isRecord(value.user)
  ) {
    return false;
  }

  const user = value.user;
  return typeof user.id === 'number'
    && Number.isInteger(user.id)
    && typeof user.name === 'string'
    && typeof user.email === 'string'
    && (user.gender === 'male'
      || user.gender === 'female'
      || user.gender === 'non_binary'
      || user.gender === 'prefer_not_to_say');
}

async function readStoredSession(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(SESSION_STORAGE_KEY);
  }

  try {
    const SecureStore = await import('expo-secure-store');
    const secureValue = await SecureStore.getItemAsync(SESSION_STORAGE_KEY);
    if (secureValue !== null) {
      return secureValue;
    }
  } catch (error: unknown) {
    console.warn('SecureStore is unavailable; using the local storage fallback:', error);
  }
  return AsyncStorage.getItem(SESSION_STORAGE_KEY);
}

async function writeStoredSession(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, value);
    return;
  }

  try {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.setItemAsync(SESSION_STORAGE_KEY, value);
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error: unknown) {
    console.warn('SecureStore is unavailable; using the local storage fallback:', error);
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, value);
  }
}

async function removeStoredSession(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }

  const [secureResult, fallbackResult] = await Promise.allSettled([
    import('expo-secure-store').then((SecureStore) =>
      SecureStore.deleteItemAsync(SESSION_STORAGE_KEY)),
    AsyncStorage.removeItem(SESSION_STORAGE_KEY),
  ]);
  if (secureResult.status === 'rejected') {
    throw secureResult.reason;
  }
  if (fallbackResult.status === 'rejected') {
    throw fallbackResult.reason;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const storedValue = await readStoredSession();
        if (!storedValue) {
          return;
        }

        let storedSession: unknown;
        try {
          storedSession = JSON.parse(storedValue);
        } catch (error: unknown) {
          console.warn('Could not parse the saved authentication session:', error);
          await removeStoredSession();
          return;
        }
        if (!isAuthSession(storedSession)) {
          await removeStoredSession();
          return;
        }

        if (active) {
          setSession(storedSession);
          setLoading(false);
        }

        try {
          const user = await getCurrentUserRequest(storedSession.token);
          const validatedSession = { ...storedSession, user };
          if (active) {
            setSession(validatedSession);
          }
          await writeStoredSession(JSON.stringify(validatedSession));
        } catch (error: unknown) {
          if (error instanceof ApiResponseError && error.status === 401) {
            await removeStoredSession();
            if (active) {
              setSession(null);
            }
          } else {
            console.warn('Could not validate the saved session; keeping it for offline use:', error);
          }
        }
      } catch (error: unknown) {
        console.error('Could not restore the saved authentication session:', error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const applySession = useCallback(async (nextSession: AuthSession) => {
    await writeStoredSession(JSON.stringify(nextSession));
    setSession(nextSession);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await applySession(await loginRequest(email, password));
  }, [applySession]);

  const signup = useCallback(async (
    name: string,
    email: string,
    password: string,
    gender: AuthGender,
  ) => {
    await applySession(await signupRequest(name, email, password, gender));
  }, [applySession]);

  const logout = useCallback(async () => {
    setSession(null);
    await removeStoredSession();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    loading,
    login,
    signup,
    logout,
  }), [session, loading, login, signup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
