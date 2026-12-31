import { apiClient } from './apiClient';

export const farmerService = {
  async getDashboardStats() {
    const res = await apiClient.get('/api/farmer/dashboard');
    return res.data;
  }
};
