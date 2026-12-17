import api from './api';

export const publicService = {
  getHomeData: async () => {
    const response = await api.get('/public/home');
    return response.data?.data;
  },
  submitContact: async (payload) => {
    const response = await api.post('/contact', payload);
    return response.data;
  },
  subscribeNewsletter: async (email) => {
    const response = await api.post('/newsletter', { email });
    return response.data;
  },
};
