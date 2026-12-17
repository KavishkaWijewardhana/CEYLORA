import api from './api';

export const guideService = {
  getAll: async (params = {}) => {
    const response = await api.get('/guides', { params });
    return response.data;
  },
  getById: async (idOrSlug) => {
    const response = await api.get(`/guides/${idOrSlug}`);
    return response.data?.data;
  },
  getMyProfile: async () => {
    const response = await api.get('/guides/me/profile');
    return response.data?.data;
  },
  createProfile: async (payload) => {
    const response = await api.post('/guides/profile', payload);
    return response.data;
  },
  updateProfile: async (payload) => {
    const response = await api.put('/guides/profile', payload);
    return response.data;
  },
};
