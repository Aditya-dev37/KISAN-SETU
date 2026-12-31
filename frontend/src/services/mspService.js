import { apiClient } from './apiClient';

export const mspService = {
  async getMspRates(params = {}) {
    const res = await apiClient.get('/api/msp', params);
    return res.data;
  }
};
