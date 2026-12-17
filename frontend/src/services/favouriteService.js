import api from './api';

export const favouriteService = {
  getAll: async () => {
    const response = await api.get('/favourites');
    return response.data?.data?.items || [];
  },
  toggle: async (targetType, targetId) => {
    const response = await api.post('/favourites', { targetType, targetId });
    return response.data;
  },
  remove: async (id) => {
    const response = await api.delete(`/favourites/${id}`);
    return response.data;
  },
};
