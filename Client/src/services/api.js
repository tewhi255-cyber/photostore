import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const userAPI = {
  getUsers: (params) => api.get('/users', { params }),
  updateProfile: (data) => api.put('/users/profile', data),
  updateProfilePicture: (formData) => api.put('/users/profile-picture', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteAccount: (data) => api.delete('/users/account', { data }),
  toggleUserStatus: (id) => api.put(`/users/${id}/toggle-status`),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

export const imageAPI = {
  upload: (formData, onProgress) => api.post('/images/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  }),
  getImages: (params) => api.get('/images', { params }),
  getImage: (id) => api.get(`/images/${id}`),
  updateImage: (id, data) => api.put(`/images/${id}`, data),
  deleteImage: (id) => api.delete(`/images/${id}`),
  restoreImage: (id) => api.put(`/images/${id}/restore`),
  permanentDeleteImage: (id) => api.delete(`/images/${id}/permanent`),
  incrementDownload: (id) => api.post(`/images/${id}/download`),
};

export const albumAPI = {
  create: (data) => api.post('/albums', data),
  getAll: () => api.get('/albums'),
  getOne: (id) => api.get(`/albums/${id}`),
  update: (id, data) => api.put(`/albums/${id}`, data),
  delete: (id) => api.delete(`/albums/${id}`),
  addImages: (id, imageIds) => api.post(`/albums/${id}/images`, { image_ids: imageIds }),
  removeImage: (albumId, imageId) => api.delete(`/albums/${albumId}/images/${imageId}`),
  getImages: (id) => api.get(`/albums/${id}/images`),
  updateCover: (id, imageId) => api.put(`/albums/${id}/cover`, { image_id: imageId }),
  share: (id, data) => api.post(`/albums/${id}/share`, data),
  stopShare: (id) => api.delete(`/albums/${id}/share`),
};

export const favoriteAPI = {
  toggle: (imageId) => api.post(`/favorites/${imageId}`),
  getAll: (params) => api.get('/favorites', { params }),
};

export const shareAPI = {
  create: (data) => api.post('/share', data),
  getMyShares: () => api.get('/share/my'),
  getShared: (token) => api.get(`/share/${token}`),
  delete: (id) => api.delete(`/share/${id}`),
};

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (name) => api.post('/categories', { name }),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getAdminStats: () => api.get('/dashboard/admin'),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export default api;
