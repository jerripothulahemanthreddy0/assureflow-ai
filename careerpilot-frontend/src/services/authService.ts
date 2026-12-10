import api from './api';
import type { ApiResponse, AuthResponse, RegisterResponse, User } from '../types';

export const authService = {
  async login(email: string, password: string):Promise<AuthResponse> {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
    const authData = res.data.data;
    localStorage.setItem('careerpilot_token', authData.token);
    const user: User = {
      id: authData.id,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
    };
    localStorage.setItem('careerpilot_user', JSON.stringify(user));
    return authData;
  },

  async register(fullName: string, email: string, password: string): Promise<RegisterResponse> {
    const res = await api.post<ApiResponse<RegisterResponse>>('/auth/register', { fullName, email, password });
    return res.data.data;
  },

  async verifyEmail(token: string): Promise<void> {
    await api.post(`/auth/verify-email?token=${encodeURIComponent(token)}`);
  },

  async resendVerification(email: string): Promise<void> {
    await api.post('/auth/resend-verification', { email });
  },

  logout() {
    localStorage.removeItem('careerpilot_token');
    localStorage.removeItem('careerpilot_user');
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('careerpilot_user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr) as User;
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('careerpilot_token');
  },
};
