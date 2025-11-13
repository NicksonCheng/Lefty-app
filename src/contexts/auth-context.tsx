import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import { get } from 'node_modules/axios/index.cjs';

// Replace with your backend URL or provide via env/config
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5001';
const JWT_KEY = 'user_jwt';

type User = { email?: string; name?: string; role?: string } | null;

type AuthContextType = {
  user: User;
  jwt: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isSecureStoreAvailable = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
};
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [jwt, setJwt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const getToken = async (): Promise<string | null> => {
    if (await isSecureStoreAvailable()) {
      return await SecureStore.getItemAsync(JWT_KEY);
    } else {
      return localStorage.getItem(JWT_KEY);
    }
  };
  useEffect(() => {
    // initialize axios/browser behavior for expo auth
    WebBrowser.maybeCompleteAuthSession();

    const init = async () => {
      try {
        // already login before(has jwt token)
        const token = await getToken();
        if (token) {
          setJwt(token);
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          // optionally fetch user info from backend
          try {
            const resp = await axios.get(`${BACKEND_URL}/profile`);
            console.log(resp.data);
            await setUser(resp.data || null);
          } catch (e) {
            console.warn('Failed to fetch user info', e);
          }
        }
      } catch (e) {
        console.warn('Auth init error', e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const persistToken = async (token: string | null) => {
    setJwt(token);
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      try {
        if (await isSecureStoreAvailable()) {
          const res = await SecureStore.setItemAsync(JWT_KEY, token);
          console.log(res);
        } else localStorage.setItem(JWT_KEY, token);
      } catch (e) {
        console.warn('Error saving token to SecureStore', e);
      }
    } else {
      delete axios.defaults.headers.common['Authorization'];
      try {
        await SecureStore.deleteItemAsync(JWT_KEY);
        localStorage.removeItem(JWT_KEY);
      } catch (e) {
        console.warn('Error deleting token from SecureStore', e);
      }
    }
  };
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      // Backend login with JWT
      const resp = await axios.post(`${BACKEND_URL}/login`, { email, password });
      const token = resp.data?.token;
      const userFromBackend = resp.data?.user;
      if (!token) throw new Error('No token returned from backend');
      await persistToken(token);
      setUser(userFromBackend || { email });
    } catch (err) {
      console.error('Sign in error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async ({
    name,
    email,
    password,
    role,
  }: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => {
    setLoading(true);
    try {
      // Register on backend and receive JWT
      const resp = await axios.post(`${BACKEND_URL}/auth/register`, {
        name,
        email,
        password,
        role,
      });
      const token = resp.data?.token;
      if (!token) throw new Error('No token from register');
      await persistToken(token);
      setUser(resp.data?.user || { name, email, role });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await persistToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      // Google OAuth requires custom setup with your backend
      // Implement OAuth flow through your backend endpoint
      throw new Error('Google OAuth not yet configured');
    } finally {
      setLoading(false);
    }
  };

  const signInWithApple = async () => {
    setLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const idToken = (credential as any)?.identityToken;
      if (!idToken) throw new Error('No identityToken from Apple');
      const resp = await axios.post(`${BACKEND_URL}/auth/oauth`, {
        provider: 'apple',
        id_token: idToken,
      });
      const token = resp.data?.token;
      await persistToken(token);
      setUser(resp.data?.user || null);
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    jwt,
    loading,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    signInWithApple,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
