import api from './api';

export const hotelService = {
  getAll: async (params = {}) => {
    const response = await api.get('/hotels', { params });
    return response.data;
  },
  getById: async (idOrSlug) => {
    const response = await api.get(`/hotels/${idOrSlug}`);
    return response.data?.data;
  },
  getMyHotel: async () => {
    const response = await api.get('/hotels/owner/my-hotel');
    return response.data?.data;
  },
  createHotel: async (payload) => {
    const response = await api.post('/hotels', payload);
    return response.data;
  },
  updateHotel: async (id, payload) => {
    const response = await api.put(`/hotels/${id}`, payload);
    return response.data;
  },
  deleteHotel: async (id) => {
    const response = await api.delete(`/hotels/${id}`);
    return response.data;
  },
};
