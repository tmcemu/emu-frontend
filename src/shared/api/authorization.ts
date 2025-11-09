import {axiosInstance} from './base';
import {AUTHORIZATION_ENDPOINTS} from '@/shared/config/api.config';
import type {
    RefreshTokenResponse,
} from '@/entities/session/model/types';

export const refreshToken = async (): Promise<RefreshTokenResponse> => {
    const response = await axiosInstance.post<RefreshTokenResponse>(
        AUTHORIZATION_ENDPOINTS.REFRESH_TOKEN
    );
    return response.data;
};

