// src/api/index.ts
import { authAPI } from './auth';
import { userAPI } from './user';

export { default as api } from './client';
export { authAPI } from './auth';
export { userAPI } from './user';

export default {
  auth: authAPI,
  user: userAPI,
};
