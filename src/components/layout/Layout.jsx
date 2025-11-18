import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../contexts/ThemeContext';

export default function Layout({ children }) {
    const { user, login, logout, isAnonymous } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [usernameInput, setUsernameInput] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        if (login(usernameInput)) {
            setUsernameInput('');
            setShowLoginModal(false);
        }
    };

    return (
        <div className="app-shell">
            {/* Retro Header */}
            <header className="chrome-header retro-glow sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <Link to="/" className="flex items-center gap-4 hover:opacity-90 transition-opacity">
                        <span className="text-4xl drop-shadow-sm">⚔️</span>
                        <div>
                            <h1
                                className="heading-pixel text-2xl"
                                style={{ color: 'var(--chrome-text)' }}
                            >
                                ALGOARENA
                            </h1>
                            <p
                                className="text-xs tracking-wide mt-2 uppercase"
                                style={{ color: 'var(--chrome-stripe)' }}
                            >
                                Competitive Coding Community
                            </p>
                        </div>
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 justify-end">
                        <button
                            onClick={toggleTheme}
                            className="theme-toggle"
                            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>

                        <div className="panel-retro px-4 py-3 text-sm flex items-center gap-2">
                            <span className="font-semibold">
                                {isAnonymous ? '👤 Anonymous' : `👤 ${user?.username}`}
                            </span>
                            {isAnonymous ? (
                                <button
                                    onClick={() => setShowLoginModal(true)}
                                    className="text-xs text-retro-accent hover:underline"
                                >
                                    Login
                                </button>
                            ) : (
                                <button
                                    onClick={logout}
                                    className="text-xs text-red-500 hover:underline"
                                    title="Logout (generates new anonymous ID)"
                                >
                                    Logout
                                </button>
                            )}
                        </div>

                        <Link to="/create" className="btn-retro-success">
                            + New Post
                        </Link>
                    </div>
                </div>
            </header>

            {/* Navigation Bar */}
            <nav className="chrome-nav sticky top-[112px] z-40">
                <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap gap-4 text-sm font-semibold">
                    <Link to="/" className="hover:underline">
                        📋 Forum Home
                    </Link>
                    <Link to="/create" className="hover:underline">
                        ✏️ New Topic
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 py-10 w-full flex-1">
                {children}
            </main>

            {/* Login Modal */}
            {showLoginModal && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4"
                    onClick={() => setShowLoginModal(false)}
                >
                    <div className="panel-retro w-full max-w-lg p-8" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold mb-4 text-retro-active">Set Username</h2>
                        <form className="space-y-5" onSubmit={handleLogin}>
                            <div>
                                <label className="block font-semibold mb-2">Username</label>
                                <input
                                    type="text"
                                    value={usernameInput}
                                    onChange={(e) => setUsernameInput(e.target.value)}
                                    placeholder="Enter your username..."
                                    className="input-retro"
                                    autoFocus
                                    required
                                />
                                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                                    Your user ID will remain the same, but you can set a display name.
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowLoginModal(false)}
                                    className="btn-retro flex-1"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-retro-success flex-1">
                                    Set Username
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className="chrome-footer mt-12 py-6">
                <div className="max-w-6xl mx-auto px-4 text-center text-sm flex flex-col gap-2">
                    <p>AlgoArena © 2024 • Powered by React + Firebase</p>
                    <p>Theme: {theme === 'light' ? '☀️ Light' : '🌙 Dark'}</p>
                </div>
            </footer>
        </div>
    );
}