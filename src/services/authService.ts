import api from './api';
import { API_ENDPOINTS } from '../config/api';
import type { LoginDto, LoginResponse } from '../types';

export const authService = {
  login: async (credentials: LoginDto): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>(API_ENDPOINTS.login, credentials);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getStoredUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};
