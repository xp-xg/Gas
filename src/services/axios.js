import axios from 'axios';

// Create an axios instance
const apiClient = axios.create({
  baseURL: 'http://tracking-system-backend-env.eba-yksueazq.us-east-1.elasticbeanstalk.com/api', // Set base URL for API

  //baseURL: 'http://localhost:8080/api', // Set base URL for API
  timeout: 15000, // 15 seconds timeout for more patience
});

// Request interceptor to add token to headers
apiClient.interceptors.request.use(
  (config) => {
    console.log('Making request to:', config.url);
    console.log('Method:', config.method);
    
    // Get token from localStorage (for now just send if available)
    const token = localStorage.getItem('token');
    console.log('Token found in localStorage:', !!token);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Authorization header set');
    } else {
      console.warn('No token found in localStorage for request to:', config.url);
    }
    
    // Ensure content-type header for all requests
    if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    console.log('Successful response from:', response.config.url);
    return response;
  },
  (error) => {
    console.error('Response error details:');
    console.error('- URL:', error.config?.url);
    console.error('- Method:', error.config?.method);
    console.error('- Status:', error.response?.status);
    console.error('- Status Text:', error.response?.statusText);
    console.error('- Error message:', error.message);
    
    return Promise.reject(error);
  }
);

export default apiClient;