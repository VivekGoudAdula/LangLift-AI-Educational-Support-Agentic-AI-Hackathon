import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

// Temporary API base URL - will be moved to config
const API_BASE_URL = 'http://localhost:8000';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, userData: Partial<User>) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('langlift_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      // Prepare form data for OAuth2 password flow
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      formData.append('grant_type', 'password');
      formData.append('scope', '');
      formData.append('client_id', '');
      formData.append('client_secret', '');

      // First, try to log in with the provided credentials
      const response = await fetch(`${API_BASE_URL}/api/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'accept': 'application/json'
        },
        body: formData.toString(),
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        console.error('Login error response:', responseData);
        throw new Error(responseData.detail || 'Login failed. Please check your credentials.');
      }

      const { access_token } = responseData;
      
      if (!access_token) {
        throw new Error('No access token received');
      }
      
      console.log('Login successful, token received');
      
      // Store the token
      localStorage.setItem('access_token', access_token);
      
      // Fetch user details
      const userResponse = await fetch(`${API_BASE_URL}/api/users/me/`, {
        headers: {
          'Authorization': `Bearer ${access_token}`,
          'accept': 'application/json',
          'Content-Type': 'application/json'
        },
      });
      
      if (!userResponse.ok) {
        const errorData = await userResponse.json().catch(() => ({}));
        console.error('User data fetch error:', userResponse.status, errorData);
        throw new Error('Failed to fetch user data');
      }
      
      const userData = await userResponse.json();
      console.log('User data received:', userData);
      
      const user: User = {
        id: userData.id.toString(),
        email: userData.email,
        name: userData.full_name || userData.username,
        preferredLanguage: userData.preferred_language || 'en',
        fieldOfStudy: userData.field_of_study || 'general',
        createdAt: userData.created_at || new Date().toISOString()
      };
      
      setUser(user);
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, userData: Partial<User>) => {
    setLoading(true);
    try {
      const username = email.split('@')[0];
      const registrationData = {
        email,
        password,
        username,
        full_name: userData.name || username,
        preferred_language: userData.preferredLanguage || 'English',
        field_of_study: userData.fieldOfStudy || 'general'
      };

      console.log('Registration request data:', registrationData);
      
      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json'
        },
        body: JSON.stringify(registrationData),
      });

      const responseData = await response.json();
      console.log('Registration response:', responseData);

      if (!response.ok) {
        throw new Error(responseData.detail || 'Registration failed. Please try again.');
      }

      // After successful registration, log the user in using the username, not email
      await signIn(responseData.username, password);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  };

  const updateProfile = async (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('langlift_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}