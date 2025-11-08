import axios, { AxiosError } from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/shared/config/api.config';

/**
 * Base API Error Response
 */
export interface ApiErrorResponse {
  error?: string;
  message?: string;
  detail?: string;
}

/**
 * Configured Axios instance with interceptors
 */
class ApiClient {
  private instance: AxiosInstance;

  constructor() {
    this.instance = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: true, // Important: send cookies with requests
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // You can add custom headers here if needed
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.instance.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error: AxiosError<ApiErrorResponse>) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized - could trigger token refresh
        if (error.response?.status === 401 && originalRequest) {
          // TODO: Implement token refresh logic if needed
          // For now, just reject the error
          return Promise.reject(error);
        }

        // Handle 403 Forbidden
        if (error.response?.status === 403) {
          // Could trigger logout or redirect to login
          console.error('Forbidden access:', error.response.data);
        }

        return Promise.reject(error);
      }
    );
  }

  public getAxiosInstance(): AxiosInstance {
    return this.instance;
  }
}

// Create and export a singleton instance
const apiClient = new ApiClient();
export const axiosInstance = apiClient.getAxiosInstance();

/**
 * Helper function to extract error message from API error
 */
export const getApiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const apiError = error as AxiosError<ApiErrorResponse>;
    return (
      apiError.response?.data?.error ||
      apiError.response?.data?.message ||
      apiError.response?.data?.detail ||
      apiError.message ||
      'An unexpected error occurred'
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
};
