import apiClient from './axios';

const API_URL = '/auth';

const register = (username, password, role) => {
  return apiClient.post(`${API_URL}/register`, {
    username,
    password,
    role,
  });
};

const login = (username, password) => {
  return apiClient
    .post(`${API_URL}/login`, {
      username,
      password,
    })
    .then((response) => {
      if (response.data.jwt) {
        localStorage.setItem('token', response.data.jwt);
      }
      return response.data;
    });
};

const logout = () => {
  localStorage.removeItem('token');
};

const authService = {
  register,
  login,
  logout,
};

export default authService;
