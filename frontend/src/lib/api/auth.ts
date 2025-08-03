// Function to get the authentication token from localStorage
export function getAuthToken(): string | null {
  return localStorage.getItem('access_token');
}

// Function to set the authentication token in localStorage
export function setAuthToken(token: string): void {
  localStorage.setItem('access_token', token);
}

// Function to remove the authentication token from localStorage
export function removeAuthToken(): void {
  localStorage.removeItem('access_token');
}

// Function to check if user is authenticated
export function isAuthenticated(): boolean {
  return !!getAuthToken();
}
