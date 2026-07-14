// API Configuration
export const API_BASE_URL = 'http://localhost:8000/api';

// Set to true to use mock API instead of real backend
export const USE_MOCK_API = false;

// Helper function to construct API URLs
export const getApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
}; 