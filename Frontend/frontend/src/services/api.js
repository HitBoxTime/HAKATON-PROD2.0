const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const makeRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('authToken');
  
  const config = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
      throw new ApiError(data.error || 'Request failed', response.status);
    }
    
    return { data };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(error.message || 'Network error', 0);
  }
};

export const authAPI = {
  checkPhone: (phone) => 
    makeRequest('/auth/check-phone', {
      method: 'POST',
      body: { phone }
    }),
  
  login: (phone, password) => 
    makeRequest('/auth/login', {
      method: 'POST',
      body: { phone, password }
    }),
  
  register: (userData) => 
    makeRequest('/auth/register', {
      method: 'POST',
      body: userData
    }),
  
  getCurrentUser: () => makeRequest('/auth/me'),
  
  updateLogo: (logoUrl) => 
    makeRequest('/auth/update-logo', {
      method: 'POST',
      body: { logo_url: logoUrl }
    }),
};

export default { authAPI };