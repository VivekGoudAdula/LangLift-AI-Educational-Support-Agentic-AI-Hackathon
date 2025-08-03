// API configuration
export const API_BASE_URL = 'http://localhost:8000';

// Get the authentication token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('access_token');
};

// Get the authorization header
export const getAuthHeader = (): { Authorization: string } | {} => {
  const token = getAuthToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
