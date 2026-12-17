import api from './api';

export const destinationService = {
  getAll: async (params = {}) => {
    const response = await api.get('/destinations', { params });
    return response.data;
  },
  getById: async (idOrSlug) => {
    const response = await api.get(`/destinations/${idOrSlug}`);
    return response.data?.data;
  },
  create: async (payload) => {
    const response = await api.post('/destinations', payload);
    return response.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`/destinations/${id}`, payload);
    return response.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/destinations/${id}`);
    return response.data;
  },
};
