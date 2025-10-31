'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken');
        console.log('Checking auth with token:', token);
        
        if (token) {
          const response = await fetch('http://localhost:3001/api/auth/me');
          console.log('Auth check response status:', response.status);
          
          if (response.ok) {
            const data = await response.json();
            console.log('Auth check data:', data);
            // Check if user has Admin role
            if (data.data && data.data.role === 'Admin') {
              setUser(data.data);
            } else {
              // User doesn't have Admin role, remove token
              console.log('User role is not Admin:', data.data?.role);
              localStorage.removeItem('authToken');
            }
          } else {
            console.log('Auth check failed, removing token');
            localStorage.removeItem('authToken');
          }
        } else {
          console.log('No token found');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        localStorage.removeItem('authToken');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      console.log('Attempting login with:', { email, password });
      
        const response = await fetch('http://localhost:3001/api/auth/test-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('Login response status:', response.status);
      const data = await response.json();
      console.log('Login response data:', data);

      if (response.ok && data.user) {
        // Check if user has Admin role
        if (data.user.role !== 'Admin') {
          console.log('Access denied - user role is not Admin:', data.user.role);
          return false;
        }
        setUser(data.user);
        localStorage.setItem('authToken', data.access_token);
        console.log('Login successful, user set:', data.user);
        return true;
      } else {
        console.log('Login failed:', data.message || 'Invalid credentials');
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authToken');
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};