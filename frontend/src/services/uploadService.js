import api from './api';

export const uploadService = {
  uploadImage: async (file, folder = 'general') => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);

    const response = await api.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data;
  },

  uploadImages: async (files, folder = 'general') => {
    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('images', file));
    formData.append('folder', folder);

    const response = await api.post('/uploads/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data?.images || [];
  },
};
