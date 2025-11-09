import axios, {AxiosError} from 'axios';
import type {AxiosInstance, InternalAxiosRequestConfig} from 'axios';

import {API_BASE_URL} from '@/shared/config/api.config';
import {clearAuth} from '@/shared/store/authStore';
import {refreshToken} from './authorization';

export interface ApiErrorResponse {
    error?: string;
    message?: string;
    detail?: string;
}

interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}


class ApiClient {
    private instance: AxiosInstance;
    private isRefreshing = false;
    private failedQueue: Array<{
        resolve: (value?: unknown) => void;
        reject: (error?: unknown) => void;
    }> = [];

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

    private processQueue(error: AxiosError | null) {
        this.failedQueue.forEach((prom) => {
            if (error) {
                prom.reject(error);
            } else {
                prom.resolve();
            }
        });

        this.failedQueue = [];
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
                const originalRequest = error.config as ExtendedAxiosRequestConfig;

                // Handle 403 Forbidden - user doesn't have permission, clear auth immediately
                if (error.response?.status === 403) {
                    clearAuth();

                    // Redirect to login page
                    if (typeof window !== 'undefined') {
                        window.location.href = '/login';
                    }

                    return Promise.reject(error);
                }

                // Handle 401 Unauthorized - token expired, try to refresh
                if (
                    error.response?.status === 401 &&
                    originalRequest &&
                    !originalRequest._retry
                ) {
                    if (this.isRefreshing) {
                        // If already refreshing, queue this request
                        return new Promise((resolve, reject) => {
                            this.failedQueue.push({resolve, reject});
                        })
                            .then(() => {
                                return this.instance(originalRequest);
                            })
                            .catch((err) => {
                                return Promise.reject(err);
                            });
                    }

                    originalRequest._retry = true;
                    this.isRefreshing = true;

                    try {
                        await refreshToken();
                        this.processQueue(null);
                        return this.instance(originalRequest);
                    } catch (refreshError) {
                        this.processQueue(refreshError as AxiosError);

                        // Clear auth state before redirecting to login
                        clearAuth();

                        // Redirect to login page
                        if (typeof window !== 'undefined') {
                            window.location.href = '/login';
                        }

                        return Promise.reject(refreshError);
                    } finally {
                        this.isRefreshing = false;
                    }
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
