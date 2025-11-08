/**
 * API Configuration
 * Contains all API endpoints and base URL configuration
 */

export const API_BASE_URL = 'http://localhost:8000/api/backend';

/**
 * Account endpoints
 */
export const ACCOUNT_ENDPOINTS = {
    LOGIN: `${API_BASE_URL}/login`,
    CHANGE_PASSWORD: `${API_BASE_URL}/password/change`,
} as const;

/**
 * Authorization endpoints
 */
export const AUTHORIZATION_ENDPOINTS = {
    REFRESH_TOKEN: `${API_BASE_URL}/refresh-token`,
} as const;

/**
 * Analysis endpoints
 */
export const ANALYSIS_ENDPOINTS = {
    CREATE: `${API_BASE_URL}/analysis/create`,
    TAKE: `${API_BASE_URL}/analysis/take`,
    REJECT: `${API_BASE_URL}/analysis/reject`,
    COMPLETE: `${API_BASE_URL}/analysis/complete`,
    GET_ALL: `${API_BASE_URL}/analysis/all`,
    GET_BY_NURSE: `${API_BASE_URL}/analysis/nurse`,
} as const;

/**
 * Cookie names used for authentication
 */

