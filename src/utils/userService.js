// Generate and persist user ID
export const getUserId = () => {
    let userId = localStorage.getItem('algoarena_userId');

    if (!userId) {
        userId = `user_${Math.random().toString(36).substring(2, 10)}`;
        localStorage.setItem('algoarena_userId', userId);
    }

    return userId;
};

export const getCurrentUser = () => {
    return {
        id: getUserId(),
        displayName: getUserId().substring(0, 12) // Show first 12 chars
    };
};