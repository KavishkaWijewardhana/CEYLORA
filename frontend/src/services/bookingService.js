import api from './api';

export const bookingService = {
  checkHotelAvailability: async (params) => {
    const response = await api.get('/hotel-bookings/availability', { params });
    return response.data?.data;
  },
  createHotelBooking: async (payload) => {
    const response = await api.post('/hotel-bookings', payload);
    return response.data;
  },
  getMyHotelBookings: async (params = {}) => {
    const response = await api.get('/hotel-bookings/my-bookings', { params });
    return response.data;
  },
  getOwnerHotelBookings: async (params = {}) => {
    const response = await api.get('/hotel-bookings/hotel-owner', { params });
    return response.data;
  },
  updateHotelBookingStatus: async (id, status) => {
    const response = await api.patch(`/hotel-bookings/${id}/status`, { status });
    return response.data;
  },
  cancelHotelBooking: async (id, cancellationReason = '') => {
    const response = await api.patch(`/hotel-bookings/${id}/cancel`, { cancellationReason });
    return response.data;
  },

  createGuideBooking: async (payload) => {
    const response = await api.post('/guide-bookings', payload);
    return response.data;
  },
  getMyGuideBookings: async (params = {}) => {
    const response = await api.get('/guide-bookings/my-bookings', { params });
    return response.data;
  },
  getGuideBookings: async (params = {}) => {
    const response = await api.get('/guide-bookings/guide', { params });
    return response.data;
  },
  updateGuideBookingStatus: async (id, status) => {
    const response = await api.patch(`/guide-bookings/${id}/status`, { status });
    return response.data;
  },
};
