import apiClient from './axios';

const API_URL = '/customers';

const getAllCustomers = () => {
  return apiClient.get(API_URL);
};

const getUnapprovedCustomers = () => {
  return apiClient.get(`${API_URL}/unapproved`);
};

const getCustomerById = (id) => {
  return apiClient.get(`${API_URL}/${id}`);
};

const createCustomer = (customerData) => {
  return apiClient.post(API_URL, customerData);
};

const updateCustomer = (id, customerData) => {
  return apiClient.put(`${API_URL}/${id}`, customerData);
};

const approveCustomer = (id) => {
  return apiClient.patch(`${API_URL}/${id}/approve`);
};

const deleteCustomer = (id) => {
  return apiClient.delete(`${API_URL}/${id}`);
};

const customerService = {
  getAllCustomers,
  getUnapprovedCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  approveCustomer,
  deleteCustomer,
};

export default customerService;
