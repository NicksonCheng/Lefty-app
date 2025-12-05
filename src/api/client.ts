// src/api/client.ts
import Axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost';
const JWT_KEY = 'user_jwt';

// 建立 Axios 實例
const api = Axios.create({
  baseURL: BACKEND_URL,
  timeout: 10000,
});

// Request 攔截：自動加上 JWT
api.interceptors.request.use(async (config) => {
  let token: string | null = null;

  // 判斷平台
  if (Platform.OS === 'web') {
    token = localStorage.getItem(JWT_KEY);
  } else {
    try {
      const available = await SecureStore.isAvailableAsync();
      if (available) {
        token = await SecureStore.getItemAsync(JWT_KEY);
      }
    } catch (e) {
      console.warn('SecureStore error', e);
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Log request details
  console.log('Request:', {
    method: config.method?.toUpperCase(),
    url: `${config.baseURL}${config.url}`,
    hasAuth: !!token,
    headers: config.headers,
  });

  return config;
});

// Response 攔截：統一錯誤處理
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 過期或無效 → 可觸發登出
      console.warn('Unauthorized - logging out');
      // 可在此呼叫 logout()
    }
    return Promise.reject(error);
  }
);

export default api;
