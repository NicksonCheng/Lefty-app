// src/api/auth.ts
import api from './client';

export const authAPI = {
  // 登入
  login: (email: string, password: string) => api.post('/login', { email, password }),

  // 註冊
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),

  // 獲取當前使用者
  getMe: () => api.get('/profile'),

  // 登出
  logout: () => api.post('/logout'),

  // 刷新 token
  refreshToken: () => api.post('/auth/refresh'),

  // Google OAuth
  signInWithGoogle: (idToken: string) =>
    api.post('/auth/oauth', { provider: 'google', id_token: idToken }),

  // Apple OAuth
  signInWithApple: (idToken: string) =>
    api.post('/auth/oauth', { provider: 'apple', id_token: idToken }),
};

export default authAPI;
