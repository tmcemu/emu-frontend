/**
 * Account Types
 */

export type AccountType = 'nurse' | 'doctor';

export interface Account {
    account_id: number;
    login: string;
    account_type: AccountType;
}

/**
 * Request/Response types for Account API
 */

export interface LoginRequest {
    login: string;
    password: string;
}

export interface LoginResponse {
    account_id: number;
    account_type: AccountType;
}

export interface ChangePasswordRequest {
    old_password: string;
    new_password: string;
}

export interface ChangePasswordResponse {
    // Empty response object
}
