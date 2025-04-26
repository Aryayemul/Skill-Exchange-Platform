// Storage keys
const TOKEN_KEY = 'userToken';
const USER_ID_KEY = 'userId';
const USER_NAME_KEY = 'userName';

// Get token from localStorage
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

// Get user ID from localStorage
export const getUserId = () => {
  return localStorage.getItem(USER_ID_KEY);
};

// Get user name from localStorage
export const getUserName = () => {
  return localStorage.getItem(USER_NAME_KEY);
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getToken();
};

// Set auth data in localStorage
export const setAuthData = (token, userId, userName) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_ID_KEY, userId);
  localStorage.setItem(USER_NAME_KEY, userName);
};

// Clear auth data from localStorage
export const clearAuthData = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(USER_NAME_KEY);
};

// Get auth header for API requests
export const getAuthHeader = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}; 