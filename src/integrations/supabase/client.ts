// This file is deprecated - using axios instead for backend communication
// If you need to set up custom axios instance config in the future, do it here
// For now, auth-context.tsx manages all axios configuration

export const axiosConfig = {
  baseURL: process.env.BACKEND_URL || 'http://localhost:5001',
};

export default axiosConfig;
