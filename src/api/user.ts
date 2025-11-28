// src/api/user.ts
import api from './client';

export const userAPI = {
  // 獲取使用者資訊
  getProfile: () => api.get('/user/profile'),

  getNearByMeal: (lat: number, lng: number, radius?: number, limit?: number) =>
    api.get('/user/nearby', {
      params: {
        lat,
        lng,
        radius: radius || 3000,
        limit: limit || 50,
      },
    }),
  // 更新使用者資訊
  updateProfile: (data: { name?: string; email?: string; role?: string }) =>
    api.patch('/user/profile', data),

  // 更改密碼
  changePassword: (oldPassword: string, newPassword: string) =>
    api.post('/user/change-password', { old_password: oldPassword, new_password: newPassword }),

  // 刪除帳號
  deleteAccount: () => api.delete('/user/account'),
};

export default userAPI;
