import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {loginAccount} from '@/shared/api/account';
import type {LoginRequest} from '@/entities/account/model/types';
import {useAuthStore} from '@/shared/store/authStore';

export const useLogin = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const setUser = useAuthStore((state) => state.setUser);

    const login = async (credentials: LoginRequest) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await loginAccount(credentials);

            // Save user data to store
            setUser({
                account_id: response.account_id,
                account_type: response.account_type,
            });

            // Redirect based on account type
            if (response.account_type === 'nurse') {
                navigate('/nurse/analysis');
            } else if (response.account_type === 'doctor') {
                navigate('/doctor/analysis');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ошибка входа');
            throw err;
        } finally {
            setIsLoading(false);
        }
    };

    return {login, isLoading, error};
};
