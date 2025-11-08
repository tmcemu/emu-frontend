/**
 * Authorization API Client
 * Handles token management and authorization checks
 */

import {axiosInstance} from './base';
import {AUTHORIZATION_ENDPOINTS} from '@/shared/config/api.config';
import type {
    RefreshTokenResponse,
} from '@/entities/session/model/types';

/**
 * Refresh access token using refresh token
 * Reads Refresh-Token from cookies
 * Sets new Access-Token and Refresh-Token cookies on success
 */
export const refreshToken = async (): Promise<RefreshTokenResponse> => {
    const response = await axiosInstance.post<RefreshTokenResponse>(
        AUTHORIZATION_ENDPOINTS.REFRESH_TOKEN
    );
    return response.data;
};

