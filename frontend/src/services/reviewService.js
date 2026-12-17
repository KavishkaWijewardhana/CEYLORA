import api from './api';

export const reviewService = {
  getReviews: async (params = {}) => {
    const response = await api.get('/reviews', { params });
    return response.data;
  },
  createReview: async (payload) => {
    const response = await api.post('/reviews', payload);
    return response.data;
  },
  updateReview: async (id, payload) => {
    const response = await api.put(`/reviews/${id}`, payload);
    return response.data;
  },
  deleteReview: async (id) => {
    const response = await api.delete(`/reviews/${id}`);
    return response.data;
  },
};
