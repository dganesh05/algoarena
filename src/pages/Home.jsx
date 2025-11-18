import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../hooks/usePosts';
import PostCard from '../components/posts/PostCard';
import Loading from '../components/ui/Loading';

export default function Home() {
    const { posts, loading, error } = usePosts();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest');

    const communityStats = useMemo(() => {
        const votes = posts.reduce((sum, post) => sum + (post.upvotes || 0), 0);
        const comments = posts.reduce((sum, post) => sum + (post.commentCount || 0), 0);
        return { votes, comments };
    }, [posts]);

    const filteredAndSortedPosts = useMemo(() => {
        let result = [...posts];

        if (searchTerm.trim()) {
            result = result.filter(post =>
                post.title.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        switch (sortBy) {
            case 'newest':
                result.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                result.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'mostUpvoted':
                result.sort((a, b) => b.upvotes - a.upvotes);
                break;
            case 'leastUpvoted':
                result.sort((a, b) => a.upvotes - b.upvotes);
                break;
            default:
                break;
        }

        return result;
    }, [posts, searchTerm, sortBy]);

    if (loading) {
        return <Loading message="Loading posts..." />;
    }

    if (error) {
        return (
            <div className="panel-retro p-6 max-w-2xl mx-auto text-center">
                <div className="text-4xl mb-2">❌</div>
                <p className="font-semibold text-red-600">Error: {error}</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            <section className="panel-retro p-6 flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <p className="text-xs text-retro-accent uppercase tracking-widest">
                            Welcome back, challenger
                        </p>
                        <h1 className="heading-pixel text-2xl text-retro-active mt-3">
                            Recent Discussions
                        </h1>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            💎 {posts.length} topics live • Keep the arena buzzing!
                        </p>
                    </div>
                    <Link to="/create" className="btn-retro-success">
                        Start New Topic
                    </Link>
                </div>
                <div className="retro-divider" />
                <div className="grid gap-4 sm:grid-cols-3" style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1rem',
                 }}>
                    <div className="surface-muted">
                        <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                            Total Topics
                        </p>
                        <p className="mt-2 text-3xl font-bold">{posts.length}</p>
                    </div>
                    <div className="surface-muted">
                        <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                            Arena Upvotes
                        </p>
                        <p className="mt-2 text-3xl font-bold">{communityStats.votes}</p>
                    </div>
                    <div className="surface-muted">
                        <p className="text-xs uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                            Comments Fired
                        </p>
                        <p className="mt-2 text-3xl font-bold">{communityStats.comments}</p>
                    </div>
                </div>
            </section>

            <section className="panel-retro p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-5">
                    <div>
                        <label className="block font-semibold mb-2 text-sm">
                            🔍 Search Posts
                        </label>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search by title..."
                            className="input-retro"
                        />
                    </div>
                    <div>
                        <label className="block font-semibold mb-2 text-sm">
                            📊 Sort By
                        </label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="input-retro"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="mostUpvoted">Most Upvoted</option>
                            <option value="leastUpvoted">Least Upvoted</option>
                        </select>
                    </div>
                </div>
                {searchTerm && (
                    <div className="text-sm flex flex-wrap items-center gap-3">
                        {filteredAndSortedPosts.length === 0 ? (
                            <p className="text-red-500">
                                ❌ No posts found matching "{searchTerm}"
                            </p>
                        ) : (
                            <p className="text-green-600">
                                ✅ Found {filteredAndSortedPosts.length} post(s) matching "{searchTerm}"
                            </p>
                        )}
                        <button
                            onClick={() => setSearchTerm('')}
                            className="btn-retro text-xs"
                        >
                            Clear
                        </button>
                    </div>
                )}
            </section>

            {posts.length === 0 ? (
                <div className="panel-retro p-12 text-center flex flex-col items-center gap-4">
                    <div className="text-6xl">📝</div>
                    <p className="text-lg font-semibold">No posts yet!</p>
                    <p style={{ color: 'var(--text-secondary)' }}>Be the first to start a discussion</p>
                    <Link to="/create" className="btn-retro-success">
                        Create First Post
                    </Link>
                </div>
            ) : filteredAndSortedPosts.length === 0 ? (
                <div className="panel-retro p-12 text-center flex flex-col items-center gap-4">
                    <div className="text-6xl">🔍</div>
                    <p className="text-lg font-semibold">No results found</p>
                    <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search</p>
                    <button
                        onClick={() => setSearchTerm('')}
                        className="btn-retro"
                    >
                        Clear Search
                    </button>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {filteredAndSortedPosts.map(post => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
}