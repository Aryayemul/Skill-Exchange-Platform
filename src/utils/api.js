import { getAuthHeader } from './auth';

const API_URL = 'http://localhost:5000/api';

// Generic API request function
const apiRequest = async (endpoint, method = 'GET', data = null, needsAuth = false) => {
  const url = `${API_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    ...(needsAuth ? getAuthHeader() : {})
  };
  
  const config = {
    method,
    headers,
    body: data ? JSON.stringify(data) : null
  };
  
  if (method === 'GET' || method === 'DELETE') {
    delete config.body;
  }
  
  try {
    console.log(`Making ${method} request to ${url}`, data ? { data } : '');
    
    const response = await fetch(url, config);
    
    // If the response is not ok, log more details
    if (!response.ok) {
      console.error(`Error response from ${url}:`, {
        status: response.status,
        statusText: response.statusText
      });
    }
    
    // Check content type to handle non-JSON responses
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const responseData = await response.json();
      
      if (!response.ok) {
        throw new Error(responseData.message || `Request failed with status ${response.status}`);
      }
      
      return responseData;
    } else {
      // Handle non-JSON responses (like HTML error pages)
      const textResponse = await response.text();
      console.error('Received non-JSON response:', textResponse.substring(0, 150) + '...');
      throw new Error(`Server returned non-JSON response with status ${response.status}`);
    }
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    
    // Handle specific errors
    if (error.name === 'SyntaxError' && error.message.includes('Unexpected token')) {
      console.error('Invalid JSON response. The server might be returning HTML instead of JSON.');
      throw new Error('Server error: The API returned an invalid response format. Please check server logs.');
    }
    
    // More detailed error handling
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      console.error('Network error detected. Possible causes:');
      console.error('- Backend server is not running');
      console.error('- CORS issues');
      console.error('- Network connectivity problems');
      throw new Error('Network error: Unable to connect to the server. Please check if the backend is running.');
    }
    
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: (userData) => apiRequest('/users', 'POST', userData),
  login: (credentials) => apiRequest('/users/login', 'POST', credentials),
  getProfile: () => apiRequest('/users/profile', 'GET', null, true),
  updateProfile: (userData) => apiRequest('/users/profile', 'PUT', userData, true)
};

// Skills API
export const skillsAPI = {
  getAll: () => apiRequest('/skills'),
  getById: (id) => apiRequest(`/skills/${id}`),
  create: (skillData) => apiRequest('/skills', 'POST', skillData, true),
  update: (id, skillData) => apiRequest(`/skills/${id}`, 'PUT', skillData, true),
  delete: (id) => apiRequest(`/skills/${id}`, 'DELETE', null, true),
  getMySkills: () => apiRequest('/skills/myskills', 'GET', null, true),
  search: (searchTerm, category) => {
    const queryParams = new URLSearchParams();
    if (searchTerm) queryParams.append('searchTerm', searchTerm);
    if (category) queryParams.append('category', category);
    return apiRequest(`/skills/search?${queryParams.toString()}`);
  }
};

// Listings API
export const listingsAPI = {
  getAll: () => apiRequest('/listings'),
  getById: (id) => apiRequest(`/listings/${id}`),
  create: (listingData) => apiRequest('/listings', 'POST', listingData, true),
  update: (id, listingData) => apiRequest(`/listings/${id}`, 'PUT', listingData, true),
  delete: (id) => apiRequest(`/listings/${id}`, 'DELETE', null, true),
  getMyListings: () => apiRequest('/listings/mylistings', 'GET', null, true),
  search: (searchTerm, skill) => {
    const queryParams = new URLSearchParams();
    if (searchTerm) queryParams.append('searchTerm', searchTerm);
    if (skill) queryParams.append('skill', skill);
    return apiRequest(`/listings/search?${queryParams.toString()}`);
  }
};

// Requests API
export const requestsAPI = {
  create: (requestData) => apiRequest('/requests', 'POST', requestData, true),
  getSent: () => apiRequest('/requests/sent', 'GET', null, true),
  getReceived: () => apiRequest('/requests/received', 'GET', null, true),
  updateStatus: (id, status) => apiRequest(`/requests/${id}`, 'PUT', { status }, true),
  checkStatus: (skillId) => {
    const queryParams = new URLSearchParams();
    queryParams.append('skillId', skillId);
    return apiRequest(`/requests/check?${queryParams.toString()}`, 'GET', null, true);
  }
};

// Messages API
export const messagesAPI = {
  send: async (data) => {
    console.log('API send message data:', data);
    // Check required fields
    if (!data.receiverId || !data.text) {
      throw new Error('receiverId and text are required');
    }
    
    try {
      return await apiRequest('/messages', 'POST', data, true);
    } catch (error) {
      console.error('Error sending message:', error);
      if (error.message.includes('connection request')) {
        throw new Error('You can only message users who have accepted your connection request');
      }
      throw error;
    }
  },
  getConversations: async () => {
    try {
      return await apiRequest('/messages', 'GET', null, true);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      throw error;
    }
  },
  getConversation: async (userId) => {
    try {
      return await apiRequest(`/messages/${userId}`, 'GET', null, true);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      if (error.message.includes('connection request')) {
        throw new Error('You can only view messages with users who have accepted your connection request');
      }
      throw error;
    }
  }
}; 