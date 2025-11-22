// src/api/index.ts
import { authAPI } from './auth';
import { userAPI } from './user';
import { merchantAPI } from './merchant';

export { default as api } from './client';
export { authAPI } from './auth';
export { userAPI } from './user';
export { merchantAPI } from './merchant';

export default {
  auth: authAPI,
  user: userAPI,
  merchant: merchantAPI,
};
