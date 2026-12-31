import { apiClient } from './apiClient';

export const nlpService = {
  async standardizeVoiceListing(transcript, language = 'hi') {
    const res = await apiClient.post('/api/nlp/standardize', { transcript, language });
    return res;
  },

  async standardizeProduce(transcript, language = 'hi') {
    return this.standardizeVoiceListing(transcript, language);
  }
};
