// src/api/merchant.ts
import api from './client';

export const merchantAPI = {
  // 獲取當前用戶的商家資料
  getMyMerchant: () => api.get('/merchants/me'),

  // 設定商家資料
  setupMerchant: (data: {
    user_id: number;
    store_name: string;
    address: string;
    phone: string;
    lat: number;
    lng: number;
  }) => api.post('/merchants/setup', data),

  // 獲取商家的所有商品
  getMealboxes: (merchantId: number) => api.get(`/merchants/mealboxes/${merchantId}`),

  // 新增商品
  createMealboxes: (data: { merchant_id: number; products: any[] }) =>
    api.post('/merchants/mealboxes', data),

  // 更新商品
  updateMealboxes: (data: { merchant_id: number; products: any[] }) =>
    api.put('/merchants/mealboxes', data),
};

export default merchantAPI;
