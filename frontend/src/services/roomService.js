import api from './api';

export const roomService = {
  getMyRooms: async () => {
    const response = await api.get('/rooms/my-rooms');
    return response.data?.data;
  },
  createRoom: async (payload) => {
    const response = await api.post('/rooms', payload);
    return response.data;
  },
  updateRoom: async (id, payload) => {
    const response = await api.put(`/rooms/${id}`, payload);
    return response.data;
  },
  deleteRoom: async (id) => {
    const response = await api.delete(`/rooms/${id}`);
    return response.data;
  },
};
