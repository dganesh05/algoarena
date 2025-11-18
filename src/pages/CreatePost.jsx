import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { usePosts } from '../hooks/usePosts';
import { getCurrentUser } from '../utils/userService';
import { analyzePost } from '../utils/mlService';

export default function CreatePost() {
    const navigate = useNavigate();
    const { createPost } = usePosts();
    const user = getCurrentUser();

    const [loading, setLoading] = useState(false);
    const [referencedPost, setReferencedPost] = useState(null);
    const [autoSentiment, setAutoSentiment] = useState(true);
    const [topicsText, setTopicsText] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        imageUrl: '',
        platform: 'LeetCode',
        problemLink: '',
        repostId: '',
        sentiment: 'NEUTRAL'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            alert('Please enter a title');
            return;
        }
        const manualTopics = topicsText.split(',').map(t => t.trim()).filter(Boolean);
        try {
            setLoading(true);
            setAnalyzing(true);
            console.log('🤖 Analyzing post with ML...');
            const mlResults = await analyzePost(formData.title, formData.content);
            console.log('✅ ML Results:', mlResults);
            setAnalyzing(false);
            await createPost({
                ...formData,
                authorId: user.id,
                sentiment: autoSentiment
                    ? mlResults?.sentiment ?? 'NEUTRAL'
                    : formData.sentiment,
                sentimentScore: mlResults?.sentimentScore ?? null,
                topics: mlResults?.topics?.length ? mlResults.topics : manualTopics,
                repostId: formData.repostId || null
            });
            navigate('/');
        } catch (err) {
            alert('Error creating post: ' + err.message);
        } finally {
            setLoading(false);
            setAnalyzing(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFetchRepost = async () => {
        if (!formData.repostId.trim()) {
            setReferencedPost(null);
            return;
        }
        try {
            const docRef = doc(db, 'posts', formData.repostId.trim());
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setReferencedPost({ id: docSnap.id, ...docSnap.data() });
            } else {
                alert('Post not found with that ID');
                setReferencedPost(null);
            }
        } catch (err) {
            alert('Error fetching post: ' + err.message);
            setReferencedPost(null);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="panel-retro p-4 mb-6">
                <h1 className="heading-pixel text-2xl text-retro-active">Create New Topic</h1>
            </div>
            <form onSubmit={handleSubmit} className="post-card p-6">
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Topic Title *</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="e.g., Need help with Two Sum problem"
                        className="input-retro"
                        required
                    />
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Message</label>
                    <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        placeholder="Describe your problem or share your thoughts..."
                        rows={8}
                        className="input-retro"
                    />
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Topics (comma separated)</label>
                    <input
                        type="text"
                        value={topicsText}
                        onChange={(e) => setTopicsText(e.target.value)}
                        placeholder="arrays, two-sum, hash-map"
                        className="input-retro"
                    />
                    {topicsText && (
                        <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                            Preview: {topicsText.split(',').map(t => t.trim()).filter(Boolean).join(' | ')}
                        </p>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2 flex items-center gap-2">Sentiment
                        <input
                            type="checkbox"
                            checked={autoSentiment}
                            onChange={() => setAutoSentiment(s => !s)}
                            title="Toggle auto sentiment analysis"
                        />
                        <span className="text-xs">Auto</span>
                    </label>
                    {!autoSentiment && (
                        <select
                            name="sentiment"
                            value={formData.sentiment}
                            onChange={handleChange}
                            className="input-retro"
                        >
                            <option value="NEUTRAL">Neutral</option>
                            <option value="POSITIVE">Positive</option>
                            <option value="NEGATIVE">Negative</option>
                        </select>
                    )}
                    {autoSentiment && (
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            Will auto-detect from message content.
                        </p>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">🔗 Reference Post ID (Optional)</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            name="repostId"
                            value={formData.repostId}
                            onChange={handleChange}
                            placeholder="Paste post ID to create a thread..."
                            className="input-retro flex-1"
                        />
                        <button type="button" onClick={handleFetchRepost} className="btn-retro">Preview</button>
                    </div>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                        💡 Tip: Copy post ID from the URL or use Copy ID button when viewing a post
                    </p>
                    {referencedPost && (
                        <div className="mt-3 panel-retro p-3">
                            <p className="text-xs font-semibold mb-2">📌 Referencing:</p>
                            <p className="text-sm font-bold">{referencedPost.title}</p>
                            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                                by {referencedPost.authorId?.substring(0, 12)}
                            </p>
                        </div>
                    )}
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Platform</label>
                    <select
                        name="platform"
                        value={formData.platform}
                        onChange={handleChange}
                        className="input-retro"
                    >
                        <option>LeetCode</option>
                        <option>Codeforces</option>
                        <option>HackerRank</option>
                        <option>AtCoder</option>
                        <option>CodeChef</option>
                        <option>Other</option>
                    </select>
                </div>
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Problem Link</label>
                    <input
                        type="url"
                        name="problemLink"
                        value={formData.problemLink}
                        onChange={handleChange}
                        placeholder="https://leetcode.com/problems/..."
                        className="input-retro"
                    />
                </div>
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Image URL</label>
                    <input
                        type="url"
                        name="imageUrl"
                        value={formData.imageUrl}
                        onChange={handleChange}
                        placeholder="https://example.com/image.png"
                        className="input-retro"
                    />
                </div>
                {analyzing && (
                    <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded border-2 border-blue-500">
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1">
                                <div
                                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                    style={{ animationDelay: '0ms' }}
                                />
                                <div
                                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                    style={{ animationDelay: '150ms' }}
                                />
                                <div
                                    className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                    style={{ animationDelay: '300ms' }}
                                />
                            </div>
                            <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                                🤖 Analyzing with AI...
                            </span>
                        </div>
                    </div>
                )}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="btn-retro flex-1"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="btn-retro-success flex-1">
                        {loading ? (analyzing ? '🤖 Analyzing...' : 'Posting...') : 'Post Topic'}
                    </button>
                </div>
            </form>
        </div>
    );
}
