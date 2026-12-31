import { apiClient } from './apiClient';

export const chatService = {
  /**
   * Sends a user query to the Kisan Setu AI assistant
   * @param {Object} payload
   * @param {string} payload.message - The message entered or spoken by the user
   * @param {Array} [payload.history] - Previous messages [{ role: 'user' | 'assistant', content: string }]
   * @param {string} [payload.language] - Selected interface language (e.g. Hindi, English)
   * @param {string} [payload.role] - Current portal role (farmer, consumer, exporter)
   * @returns {Promise<{ success: boolean, reply: string, model?: string }>}
   */
  async sendMessage({ message, history = [], language = 'English', role = 'farmer' }) {
    try {
      const res = await apiClient.post('/api/chat', {
        message,
        history,
        language,
        role,
      });
      return res;
    } catch (error) {
      console.error('Chat service error:', error);
      throw error;
    }
  },
};
