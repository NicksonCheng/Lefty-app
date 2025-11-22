import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import { authAPI } from '@/api/auth';
import { userAPI } from '@/api';

// JWT Key for storage
const JWT_KEY = 'user_jwt';

type User = {
  id?: number;
  email?: string;
  name?: string;
  role?: string;
  merchant_id?: number;
} | null;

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
  }) => Promise<any>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  setUser: (user: User) => void;
  updateMerchantId: (merchantId: number) => void;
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
    WebBrowser.maybeCompleteAuthSession();

    const init = async () => {
      try {
        const token = await getToken();
        if (token) {
          setJwt(token);
          try {
            const resp = await userAPI.getProfile();
            setUser(resp.data || null);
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
      try {
        if (await isSecureStoreAvailable()) {
          await SecureStore.setItemAsync(JWT_KEY, token);
        } else {
          localStorage.setItem(JWT_KEY, token);
        }
      } catch (e) {
        console.warn('Error saving token', e);
      }
    } else {
      try {
        if (await isSecureStoreAvailable()) await SecureStore.deleteItemAsync(JWT_KEY);
        else localStorage.removeItem(JWT_KEY);
      } catch (e) {
        console.warn('Error deleting token', e);
      }
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const resp = await authAPI.login(email, password);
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
      const resp = await authAPI.register({ name, email, password, role });
      // Backend returns { message, user_id } on successful registration
      // No token is returned, so we don't persist or set user here
      // The caller should handle the response and call signIn if needed
      return resp.data;
    } catch (err) {
      console.error('Sign up error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await authAPI.logout();
      await persistToken(null);
      setUser(null);
    } catch (err) {
      console.error('Sign out error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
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
      const resp = await authAPI.signInWithApple(idToken);
      const token = resp.data?.token;
      await persistToken(token);
      setUser(resp.data?.user || null);
    } catch (err) {
      console.error('Apple sign in error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateMerchantId = (merchantId: number) => {
    if (user) {
      setUser({ ...user, merchant_id: merchantId });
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
    setUser,
    updateMerchantId,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
