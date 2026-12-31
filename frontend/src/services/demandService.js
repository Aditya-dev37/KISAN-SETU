import { apiClient } from './apiClient';

export const demandService = {
  async getDemands(params = {}) {
    const res = await apiClient.get('/api/bulk-demands', params);
    return res.data;
  },

  async createDemand(demandData) {
    const res = await apiClient.post('/api/bulk-demands', demandData);
    return res.data;
  },

  async getDemandResponses(demandId) {
    const res = await apiClient.get(`/api/demands/responses/${demandId}`);
    return res.data;
  },

  async respondToDemand(demandId, responseData) {
    const res = await apiClient.post(`/api/demands/${demandId}/respond`, responseData);
    return res.data;
  },

  async acceptDemandOffer(demandId, responseId) {
    const res = await apiClient.post('/api/demands/accept-offer', { demandId, responseId });
    return res.data;
  },

  async deleteDemand(demandId) {
    const res = await apiClient.delete(`/api/bulk-demands/${demandId}`);
    return res.data;
  }
};
