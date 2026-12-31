import { apiClient } from './apiClient';

export const priceIntelligenceService = {
  async getPredictions(crop = null) {
    const params = crop ? { crop } : {};
    const res = await apiClient.get('/api/ml/prediction', params);
    return res.data;
  }
};
