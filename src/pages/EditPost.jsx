import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { getCurrentUser } from '../utils/userService';
import { analyzeSentiment } from '../utils/mlService';
import Loading from '../components/ui/Loading';

export default function EditPost() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = getCurrentUser();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [autoSentiment, setAutoSentiment] = useState(false);
    const [topicsText, setTopicsText] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        imageUrl: '',
        platform: 'LeetCode',
        problemLink: '',
        sentiment: 'NEUTRAL'
    });

    useEffect(() => {
        fetchPost();
    }, [id]);

    const fetchPost = async () => {
        try {
            const docRef = doc(db, 'posts', id);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const postData = docSnap.data();
                if (postData.authorId !== user.id) {
                    alert('You can only edit your own posts!');
                    navigate(`/post/${id}`);
                    return;
                }
                setFormData({
                    title: postData.title || '',
                    content: postData.content || '',
                    imageUrl: postData.imageUrl || '',
                    platform: postData.platform || 'LeetCode',
                    problemLink: postData.problemLink || '',
                    sentiment: postData.sentiment || 'NEUTRAL'
                });
                setTopicsText((postData.topics || []).join(', '));
            } else {
                alert('Post not found!');
                navigate('/');
            }
        } catch (err) {
            console.error('Error fetching post:', err);
            alert('Error loading post');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            alert('Please enter a title');
            return;
        }
        const topics = topicsText.split(',').map(t => t.trim()).filter(Boolean);
        const sentimentFinal = autoSentiment ? analyzeSentiment(formData.content) : formData.sentiment;
        try {
            setSaving(true);
            const postRef = doc(db, 'posts', id);
            await updateDoc(postRef, {
                title: formData.title,
                content: formData.content,
                imageUrl: formData.imageUrl,
                platform: formData.platform,
                problemLink: formData.problemLink,
                sentiment: sentimentFinal,
                topics,
                updatedAt: new Date()
            });
            alert('Post updated successfully!');
            navigate(`/post/${id}`);
        } catch (err) {
            alert('Error updating post: ' + err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    if (loading) {
        return <Loading message="Loading post..." />;
    }

    return (
        <div className="max-w-3xl mx-auto">
            <div className="panel-retro p-4 mb-6">
                <h1 className="heading-pixel text-2xl text-retro-active">Edit Topic</h1>
            </div>
            <form onSubmit={handleSubmit} className="post-card p-6">
                <div className="mb-4">
                    <label className="block font-semibold mb-2">Topic Title *</label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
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
                        className="input-retro"
                    />
                </div>
                <div className="flex gap-3">
                    <Link to={`/post/${id}`} className="btn-retro flex-1 text-center">Cancel</Link>
                    <button type="submit" disabled={saving} className="btn-retro-success flex-1">
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}
