import { apiClient } from './apiClient';

export const smartSellService = {
  /**
   * Generates smart sell recommendations for a given crop and cultivation cost
   * @param {Object} data
   * @param {string} data.crop
   * @param {number} data.quantity
   * @param {string} data.unit
   * @param {string} data.qualityGrade
   * @param {number} data.cultivationCost
   * @param {string} data.farmerState
   * @param {string} data.farmerDistrict
   * @param {string} data.language
   * @returns {Promise<Object>}
   */
  async getRecommendation(data) {
    try {
      const res = await apiClient.post('/api/smart-sell/recommend', data);
      return res;
    } catch (error) {
      console.error('Failed to get smart sell recommendation:', error);
      throw error;
    }
  },

  // Standard benchmark cultivation costs per quintal across India
  getDefaultCultivationCost(crop) {
    const benchmarks = {
      'Onion': 950,
      'Tomato': 850,
      'Wheat': 1250,
      'Rice': 1600,
      'Potato': 750,
      'Soybean': 2200,
      'Cotton': 3100,
      'Mustard': 1800,
      'Garlic': 2800,
      'Green Chilli': 1800,
      'Ginger': 3200,
      'Cauliflower': 900
    };

    const key = Object.keys(benchmarks).find(k => k.toLowerCase() === (crop || '').toLowerCase());
    return key ? benchmarks[key] : 1000;
  }
};
