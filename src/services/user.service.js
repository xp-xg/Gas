import apiClient from './axios';

const userService = {
  getAllUsers: () => {
    return apiClient.get('/users');
  },

  getUserById: (userId) => {
    return apiClient.get(`/users/${userId}`);
  },

  createDeliveryUser: (userData) => {
    return apiClient.post('/users', userData);
  },

  createAdminUser: (userData) => {
    return apiClient.post('/users/admin-create', userData);
  },

  updateUser: (userId, userData) => {
    return apiClient.put(`/users/${userId}`, userData);
  },
  
  deleteDeliveryUser: (userId) => {
    return apiClient.delete(`/users/${userId}`);
  }
};

export default userService;