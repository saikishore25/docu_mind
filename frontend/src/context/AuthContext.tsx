'use client';

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import { api } from '@/lib/api';
import type { User } from '@/types';

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<{ user: User }>('/auth/me')
            .then((result) => setUser(result.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    async function signIn(email: string, password: string) {
        const result = await api<{ user: User }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        setUser(result.user);
    }

    async function signUp(email: string, password: string) {
        const result = await api<{ user: User }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        setUser(result.user);
    }

    async function signOut() {
        await api('/auth/logout', { method: 'POST' });
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const value = useContext(AuthContext);

    if (!value) {
        throw new Error('useAuth must be used inside AuthProvider.');
    }

    return value;
}
