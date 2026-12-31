import { apiClient } from './apiClient';

export const notificationService = {
  async getNotifications(params = {}) {
    const res = await apiClient.get('/api/notifications', params);
    return res.data;
  },

  async markAllRead(role) {
    const query = role ? `?role=${role}` : '';
    const res = await apiClient.post(`/api/notifications/mark-all-read${query}`);
    return res.data;
  },

  async markRead(id) {
    const res = await apiClient.post(`/api/notifications/${id}/read`);
    return res.data;
  },

  async clearNotifications(role) {
    const query = role ? `?role=${role}` : '';
    const res = await apiClient.post(`/api/notifications/clear${query}`);
    return res.data;
  }
};

