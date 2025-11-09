export const API_BASE_URL = 'https://lk.tmcemu.ru/api/backend';


export const ACCOUNT_ENDPOINTS = {
    LOGIN: `${API_BASE_URL}/login`,
    CHANGE_PASSWORD: `${API_BASE_URL}/password/change`,
} as const;

export const AUTHORIZATION_ENDPOINTS = {
    REFRESH_TOKEN: `${API_BASE_URL}/refresh-token`,
} as const;

export const ANALYSIS_ENDPOINTS = {
    CREATE: `${API_BASE_URL}/analysis/create`,
    TAKE: `${API_BASE_URL}/analysis/take`,
    REJECT: `${API_BASE_URL}/analysis/reject`,
    COMPLETE: `${API_BASE_URL}/analysis/complete`,
    GET_ALL: `${API_BASE_URL}/analysis/all`,
    GET_BY_NURSE: `${API_BASE_URL}/analysis/nurse`,
    DOWNLOAD_STUDY: `${API_BASE_URL}/analysis/study`,
    DOWNLOAD_ACTIVITY_DIARY: `${API_BASE_URL}/analysis/activity_diary`,
    DOWNLOAD_CONCLUSION: `${API_BASE_URL}/analysis/conclusion`,
} as const;

