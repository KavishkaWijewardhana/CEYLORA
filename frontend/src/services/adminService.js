import api from './api';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data?.data;
  },
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },
  updateUserStatus: async (id, accountStatus) => {
    const response = await api.patch(`/admin/users/${id}/status`, { accountStatus });
    return response.data;
  },
  getHotels: async (params = {}) => {
    const response = await api.get('/admin/hotels', { params });
    return response.data;
  },
  getGuides: async (params = {}) => {
    const response = await api.get('/admin/guides', { params });
    return response.data;
  },
  approveOrRejectHotel: async (id, payload) => {
    const response = await api.patch(`/admin/hotels/${id}/approval`, payload);
    return response.data;
  },
  approveOrRejectGuide: async (id, payload) => {
    const response = await api.patch(`/admin/guides/${id}/approval`, payload);
    return response.data;
  },
  getBookings: async (params = {}) => {
    const response = await api.get('/admin/bookings', { params });
    return response.data;
  },
  getReviews: async (params = {}) => {
    const response = await api.get('/admin/reviews', { params });
    return response.data;
  },
  moderateReview: async (id, moderationStatus) => {
    const response = await api.patch(`/admin/reviews/${id}/moderation`, { moderationStatus });
    return response.data;
  },
  getReports: async () => {
    const response = await api.get('/admin/reports');
    return response.data?.data;
  },
  updateContactStatus: async (id, status) => {
    const response = await api.patch(`/admin/contact-messages/${id}`, { status });
    return response.data;
  },
  getActivityLogs: async (params = {}) => {
    const response = await api.get('/admin/activity-logs', { params });
    return response.data;
  },
};
