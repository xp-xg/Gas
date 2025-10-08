import React, { createContext, useContext, useState } from 'react';
import authService from '../services/auth.service';
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        // For development, skip token validation since we're using dummy tokens
        return parsedUser;
      } catch (parseError) {
        console.error('Error parsing saved user:', parseError);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        return null;
      }
    }
    
    return null;
  });

  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password);
      if (response.jwt) {
        // Store the user info from the response (not decoded from JWT)
        const userData = {
          username: response.username,
          role: response.role,
          token: response.jwt
        };
        
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', response.jwt);
        setUser(userData);
        return userData;
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
