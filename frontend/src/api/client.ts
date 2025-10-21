import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';
import router from '@/router';

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    const token = authStore.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const authStore = useAuthStore();

    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - clear auth and redirect to login
          authStore.logout();
          router.push({ name: 'Login' });
          ElMessage.error('Session expired. Please login again.');
          break;

        case 403:
          ElMessage.error(data.message || 'You do not have permission to perform this action');
          break;

        case 404:
          ElMessage.error(data.message || 'Resource not found');
          break;

        case 500:
          ElMessage.error(data.message || 'Server error. Please try again later.');
          break;

        default:
          ElMessage.error(data.message || 'An error occurred');
      }
    } else if (error.request) {
      ElMessage.error('Network error. Please check your connection.');
    } else {
      ElMessage.error('An unexpected error occurred');
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// Helper functions
export const get = <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  return apiClient.get(url, config).then((res) => res.data);
};

export const post = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
  return apiClient.post(url, data, config).then((res) => res.data);
};

export const put = <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
  return apiClient.put(url, data, config).then((res) => res.data);
};

export const del = <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  return apiClient.delete(url, config).then((res) => res.data);
};
