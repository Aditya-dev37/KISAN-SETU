import { apiClient } from './apiClient';

export const productService = {
  async getProducts(params = {}) {
    const res = await apiClient.get('/api/products', params);
    return res.data;
  },

  async getProductById(id) {
    const res = await apiClient.get(`/api/products/${id}`);
    return res.data;
  },

  async addProduct(productData) {
    const res = await apiClient.post('/api/products', productData);
    return res.data;
  },

  async deleteProduct(id) {
    const res = await apiClient.delete(`/api/products/${id}`);
    return res.data;
  }
};
