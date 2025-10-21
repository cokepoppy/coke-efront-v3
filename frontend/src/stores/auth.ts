import { defineStore } from 'pinia';
import { authApi, type User, type LoginRequest, type RegisterRequest } from '@/api/auth.api';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('token'),
    refreshToken: localStorage.getItem('refreshToken'),
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user,
    userRoles: (state) => state.user?.roles || [],
    hasRole: (state) => {
      return (role: string) => state.user?.roles.includes(role) || false;
    },
  },

  actions: {
    async login(credentials: LoginRequest) {
      try {
        const response = await authApi.login(credentials);
        this.setAuth(response.token, response.refreshToken, response.user);
        return response;
      } catch (error) {
        throw error;
      }
    },

    async register(data: RegisterRequest) {
      try {
        const response = await authApi.register(data);
        return response;
      } catch (error) {
        throw error;
      }
    },

    async fetchUser() {
      try {
        const response = await authApi.getMe();
        this.user = response.user;
      } catch (error) {
        this.logout();
        throw error;
      }
    },

    async refreshAccessToken() {
      try {
        if (!this.refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await authApi.refreshToken(this.refreshToken);
        this.token = response.token;
        localStorage.setItem('token', response.token);
      } catch (error) {
        this.logout();
        throw error;
      }
    },

    async logout() {
      try {
        await authApi.logout();
      } catch (error) {
        // Ignore errors on logout
      } finally {
        this.clearAuth();
      }
    },

    setAuth(token: string, refreshToken: string, user: User) {
      this.token = token;
      this.refreshToken = refreshToken;
      this.user = user;

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', refreshToken);
    },

    clearAuth() {
      this.token = null;
      this.refreshToken = null;
      this.user = null;

      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    },
  },
});
