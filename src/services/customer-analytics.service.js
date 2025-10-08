import apiClient from './axios';

const customerAnalyticsService = {
  getCustomerOrderHistory: (customerId, startDate = null, endDate = null) => {
    let url = `/customer-reports/customer-order-history/${customerId}`;
    
    // Add query parameters if dates are provided
    const params = new URLSearchParams();
    if (startDate) {
      params.append('startDate', startDate.toISOString().split('T')[0]);
    }
    if (endDate) {
      params.append('endDate', endDate.toISOString().split('T')[0]);
    }
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return apiClient.get(url).catch(error => {
      console.error('Error fetching customer order history:', error);
      throw error;
    });
  },

  getCustomerSummary: (customerId) => {
    return apiClient.get(`/customer-reports/customer-summary/${customerId}`).catch(error => {
      console.error('Error fetching customer summary:', error);
      throw error;
    });
  },

  getCustomerLoyaltyRankings: (startDate = null, endDate = null) => {
    let url = '/customer-reports/customer-loyalty-rankings';
    
    // Add query parameters if dates are provided
    const params = new URLSearchParams();
    if (startDate) {
      params.append('startDate', startDate.toISOString().split('T')[0]);
    }
    if (endDate) {
      params.append('endDate', endDate.toISOString().split('T')[0]);
    }
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return apiClient.get(url).catch(error => {
      console.error('Error fetching customer loyalty rankings:', error);
      throw error;
    });
  },

  getTopCustomers: (limit = 10, startDate = null, endDate = null) => {
    let url = '/customer-reports/top-customers';
    
    // Add query parameters
    const params = new URLSearchParams();
    params.append('limit', limit);
    
    if (startDate) {
      params.append('startDate', startDate.toISOString().split('T')[0]);
    }
    if (endDate) {
      params.append('endDate', endDate.toISOString().split('T')[0]);
    }
    
    if (params.toString()) {
      url += `?${params.toString()}`;
    }
    
    return apiClient.get(url).catch(error => {
      console.error('Error fetching top customers:', error);
      throw error;
    });
  }
};

export default customerAnalyticsService;