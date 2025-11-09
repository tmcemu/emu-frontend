import {create} from 'zustand';
import {persist} from 'zustand/middleware';

export type AccountType = 'nurse' | 'doctor';

interface User {
    account_id: number;
    account_type: AccountType;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    setUser: (user: User) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,
            setUser: (user: User) => set({user, isAuthenticated: true}),
            clearAuth: () => set({user: null, isAuthenticated: false}),
        }),
        {
            name: 'auth-storage',
        }
    )
);

// Helper function to clear auth outside of React components
export const clearAuth = () => useAuthStore.getState().clearAuth();
