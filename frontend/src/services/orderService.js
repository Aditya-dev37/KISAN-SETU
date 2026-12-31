import { apiClient } from './apiClient';

export const orderService = {
  async getOrders(params = {}) {
    const res = await apiClient.get('/api/orders', params);
    return res.data;
  },

  async getOrderById(id) {
    // strip leading '#' if present for url
    const cleanId = id.startsWith('#') ? id.slice(1) : id;
    const res = await apiClient.get(`/api/orders/${cleanId}`);
    return res.data;
  },

  async createOrder(orderData) {
    const res = await apiClient.post('/api/orders', orderData);
    return res.data;
  }
};
