import {axiosInstance} from './base';
import {ACCOUNT_ENDPOINTS} from '@/shared/config/api.config';
import type {
    LoginRequest,
    LoginResponse,
    ChangePasswordRequest,
    ChangePasswordResponse,
} from '@/entities/account/model/types';


export const loginAccount = async (
    data: LoginRequest
): Promise<LoginResponse> => {
    const response = await axiosInstance.post<LoginResponse>(
        ACCOUNT_ENDPOINTS.LOGIN,
        data
    );
    return response.data;
};

export const changePassword = async (
    data: ChangePasswordRequest
): Promise<ChangePasswordResponse> => {
    const response = await axiosInstance.put<ChangePasswordResponse>(
        ACCOUNT_ENDPOINTS.CHANGE_PASSWORD,
        data
    );
    return response.data;
};
