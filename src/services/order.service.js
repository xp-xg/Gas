import apiClient from './axios';

const orderService = {
  createOrder: (orderData) => {
    return apiClient.post('/orders', orderData);
  },

  getAllOrders: () => {
    return apiClient.get('/orders');
  },

  assignOrder: (orderId, userId) => {
    return apiClient.put(`/orders/${orderId}/assign`, { userId });
  },

  getMyDeliveries: () => {
    return apiClient.get('/orders/my-deliveries');
  },

  completeOrder: (orderId) => {
    return apiClient.put(`/orders/${orderId}/complete`, null);
  },
  
  updateOrder: (orderId, orderData) => {
    return apiClient.put(`/orders/${orderId}`, orderData);
  },
  
  deleteOrder: (orderId) => {
    return apiClient.delete(`/orders/${orderId}`);
  }
};

export default orderService;
