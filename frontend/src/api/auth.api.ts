import { post, get } from './client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  status: string;
  roles: string[];
  createdAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  refreshToken: string;
  user: User;
}

export const authApi = {
  login(data: LoginRequest): Promise<AuthResponse> {
    return post('/auth/login', data);
  },

  register(data: RegisterRequest): Promise<{ message: string; user: User }> {
    return post('/auth/register', data);
  },

  refreshToken(refreshToken: string): Promise<{ message: string; token: string }> {
    return post('/auth/refresh', { refreshToken });
  },

  getMe(): Promise<{ user: User }> {
    return get('/auth/me');
  },

  logout(): Promise<{ message: string }> {
    return post('/auth/logout');
  },
};
