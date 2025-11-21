// src/api/user.ts
import api from './client';

export const userAPI = {
  // 獲取使用者資訊
  getProfile: () => api.get('/user/profile'),

  getNearByMeal: () => api.get('/user/nearby'),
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
