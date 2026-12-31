import { apiClient } from './apiClient';

export const mandiService = {
  async getMandiPrices(params = {}) {
    const res = await apiClient.get('/api/mandi/prices', params);
    // res is { success: true, isLive: true, dataSource, totalMandis, states, commodities, data: [...] }
    return res;
  }
};
