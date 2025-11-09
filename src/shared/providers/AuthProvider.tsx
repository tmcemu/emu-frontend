import {useEffect, type ReactNode} from 'react';
import {useAuthStore} from '@/shared/store/authStore';
import {refreshToken} from '@/shared/api/authorization';

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({children}: AuthProviderProps) => {
    const {isAuthenticated, setLoading, clearAuth} = useAuthStore();

    useEffect(() => {
        const validateAuth = async () => {
            // Если пользователь не авторизован, сразу снимаем loading
            if (!isAuthenticated) {
                setLoading(false);
                return;
            }

            try {
                // Проверяем валидность сессии через refresh token
                await refreshToken();
                // Если успешно, снимаем loading
                setLoading(false);
            } catch (error) {
                // Если проверка провалилась, очищаем auth
                // clearAuth автоматически установит isLoading = false
                clearAuth();
            }
        };

        validateAuth();
    }, []);

    const isLoading = useAuthStore((state) => state.isLoading);

    // Пока идет проверка авторизации, показываем loader
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
                    <p className="text-gray-600">Проверка авторизации...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};
