import type {ReactNode} from 'react';
import {Navigate} from 'react-router-dom';
import {useAuthStore} from '../store/authStore';
import type {AccountType} from '../store/authStore';

interface PrivateRouteProps {
    children: ReactNode;
    allowedRole?: AccountType;
}

export const PrivateRoute = ({children, allowedRole}: PrivateRouteProps) => {
    const {isAuthenticated, user, isLoading} = useAuthStore();

    // Пока идет проверка авторизации, не показываем ничего
    // (AuthProvider уже показывает loader)
    if (isLoading) {
        return null;
    }

    // Если не авторизован - редирект на /login
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace/>;
    }

    // Если указана роль и она не совпадает - редирект на правильный маршрут
    if (allowedRole && user.account_type !== allowedRole) {
        const correctPath = user.account_type === 'nurse' ? '/nurse/analysis' : '/doctor/analysis';
        return <Navigate to={correctPath} replace/>;
    }

    return <>{children}</>;
};
