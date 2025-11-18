import { useState, useEffect } from 'react';

// Simple pseudo-authentication hook
export function useAuth() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Load user from localStorage on mount
        const userId = localStorage.getItem('algoarena_userId');
        const username = localStorage.getItem('algoarena_username');

        if (userId) {
            setUser({
                id: userId,
                username: username || userId.substring(0, 12),
                displayName: username || userId.substring(0, 12)
            });
        } else {
            // Auto-create anonymous user if none exists
            const newUserId = `user_${Math.random().toString(36).substring(2, 10)}`;
            localStorage.setItem('algoarena_userId', newUserId);
            setUser({
                id: newUserId,
                username: newUserId.substring(0, 12),
                displayName: newUserId.substring(0, 12)
            });
        }
    }, []);

    const login = (username) => {
        if (!username || !username.trim()) {
            alert('Please enter a username');
            return false;
        }
        const trimmed = username.trim();
        const userId = localStorage.getItem('algoarena_userId') || `user_${Math.random().toString(36).substring(2, 10)}`;
        localStorage.setItem('algoarena_userId', userId);
        localStorage.setItem('algoarena_username', trimmed);
        setUser({
            id: userId,
            username: trimmed,
            displayName: trimmed
        });
        return true;
    };

    const logout = () => {
        // Generate new anonymous user
        const newUserId = `user_${Math.random().toString(36).substring(2, 10)}`;
        localStorage.setItem('algoarena_userId', newUserId);
        localStorage.removeItem('algoarena_username');
        setUser({
            id: newUserId,
            username: newUserId.substring(0, 12),
            displayName: newUserId.substring(0, 12)
        });
    };

    const isAnonymous = !localStorage.getItem('algoarena_username');

    return {
        user,
        login,
        logout,
        isAnonymous,
        isAuthenticated: !!user
    };
}
