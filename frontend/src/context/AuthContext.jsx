
import React, { useEffect, useState } from 'react';
import { AuthContext } from './authContext';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('geip_token'));
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    // Validate saved token whenever the application starts.
    useEffect(() => {
        const validateSession = async () => {
            if (!token) {
                setUser(null);
                setIsAuthLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/api/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok || !data.user) {
                    throw new Error('Session expired.');
                }

                setUser(data.user);
            } catch {
                localStorage.removeItem('geip_token');
                setToken(null);
                setUser(null);
            } finally {
                setIsAuthLoading(false);
            }
        };

        validateSession();
    }, [token]);

    // Save user and JWT after successful OTP verification.
    const completeLogin = (userData, authToken) => {
        localStorage.setItem('geip_token', authToken);
        setToken(authToken);
        setUser(userData);
    };

    // Clear authenticated session.
    const logout = () => {
        localStorage.removeItem('geip_token');
        localStorage.removeItem('geip_user');

        setToken(null);
        setUser(null);
    };

    const hasRole = (...roles) => {
        return user ? roles.includes(user.role) : false;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                completeLogin,
                logout,
                hasRole,
                isAuthenticated: !!user && !!token,
                isAuthLoading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
