import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, updateDoc, deleteDoc, collection, addDoc, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { getCurrentUser } from '../utils/userService';
import { formatDistanceToNow } from 'date-fns';
import Loading from '../components/ui/Loading';

export default function PostDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = getCurrentUser();

    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);
    const [referencedPost, setReferencedPost] = useState(null);

    useEffect(() => {
        fetchPost();
        fetchComments();
    }, [id]);

    useEffect(() => {
        if (post?.repostId) {
            fetchReferencedPost();
        }
    }, [post]);

    const fetchPost = async () => {
        try {
            const docRef = doc(db, 'posts', id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setPost({
                    id: docSnap.id,
                    ...docSnap.data(),
                    createdAt: docSnap.data().createdAt?.toDate() || new Date()
                });
            } else {
                alert('Post not found!');
                navigate('/');
            }
        } catch (err) {
            console.error('Error fetching post:', err);
            alert('Error loading post');
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const q = query(
                collection(db, 'comments'),
                where('postId', '==', id),
                orderBy('createdAt', 'asc')
            );
            const querySnapshot = await getDocs(q);
            const commentsData = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date()
            }));
            setComments(commentsData);
        } catch (err) {
            console.error('Error fetching comments:', err);
        }
    };

    const handleUpvote = async () => {
        if (!post) return;
        try {
            const postRef = doc(db, 'posts', id);
            await updateDoc(postRef, {
                upvotes: post.upvotes + 1
            });
            setPost({ ...post, upvotes: post.upvotes + 1 });
        } catch (err) {
            alert('Error upvoting post');
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        try {
            setSubmittingComment(true);
            await addDoc(collection(db, 'comments'), {
                postId: id,
                authorId: user.id,
                content: commentText,
                createdAt: new Date()
            });
            setCommentText('');
            await fetchComments();
        } catch (err) {
            alert('Error adding comment');
        } finally {
            setSubmittingComment(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) {
            return;
        }

        try {
            // Delete all comments first
            const q = query(collection(db, 'comments'), where('postId', '==', id));
            const querySnapshot = await getDocs(q);
            await Promise.all(querySnapshot.docs.map(doc => deleteDoc(doc.ref)));

            // Delete the post
            await deleteDoc(doc(db, 'posts', id));
            alert('Post deleted successfully!');
            navigate('/');
        } catch (err) {
            alert('Error deleting post: ' + err.message);
        }
    };

    const getSentimentEmoji = (sentiment) => {
        if (sentiment === 'POSITIVE') return '😊';
        if (sentiment === 'NEGATIVE') return '😟';
        return '😐';
    };

    if (loading) {
        return <Loading message="Loading post..." />;
    }

    if (!post) return null;

    const isAuthor = post.authorId === user.id;

    const fetchReferencedPost = async () => {
        if (!post?.repostId) return;

        try {
            const docRef = doc(db, 'posts', post.repostId);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                setReferencedPost({
                    id: docSnap.id,
                    ...docSnap.data(),
                    createdAt: docSnap.data().createdAt?.toDate() || new Date()
                });
            }
        } catch (err) {
            console.error('Error fetching referenced post:', err);
        }
    };

    const handleCopyId = () => {
        navigator.clipboard.writeText(post.id);
        alert('Post ID copied to clipboard!');
    };


    return (
        <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <div className="mb-4">
                <Link to="/" className="text-retro-accent hover:underline">
                    ← Back to Forum
                </Link>
            </div>

            {/* Post Card */}
            <div className="post-card mb-6">
                {/* Header */}
                <div className="post-header">
                    <div className="flex items-center gap-2">
                        <span className="text-lg">{getSentimentEmoji(post.sentiment)}</span>
                        <span className="text-white font-semibold text-sm">
                            {post.platform || 'LeetCode'}
                        </span>
                    </div>
                    <div className="stats-bar text-white text-xs">
                        <span>⬆️ {post.upvotes}</span>
                        <span>💬 {comments.length}</span>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-retro-active mb-4">
                        {post.title}
                    </h1>

                    {/* Topics */}
                    {post.topics && post.topics.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                            {post.topics.map(topic => (
                                <span key={topic} className="badge-retro">
                                    {topic}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Meta */}
                    <div className="stats-bar mb-4 pb-4 border-b border-gray-300">
                        <span>👤 {post.authorId?.substring(0, 12)}</span>
                        <span>•</span>
                        <span>🕐 {formatDistanceToNow(post.createdAt, { addSuffix: true })}</span>
                    </div>

                    {/* Post Content */}
                    {post.content && (
                        <div className="mb-4 text-gray-700 whitespace-pre-wrap">
                            {post.content}
                        </div>
                    )}

                    {/* Referenced Post */}
                    {/* Referenced Post Thread */}
                    {referencedPost && (
                        <div className="mb-4">
                            <div className="panel-retro p-4 bg-yellow-50 dark:bg-yellow-900/20">
                                <p className="text-xs font-semibold mb-2">
                                    🔗 This post references:
                                </p>
                                <Link
                                    to={`/post/${referencedPost.id}`}
                                    className="block hover:opacity-80"
                                >
                                    <div className="post-card p-3">
                                        <h3 className="font-bold text-sm mb-1">
                                            {referencedPost.title}
                                        </h3>
                                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                            by {referencedPost.authorId?.substring(0, 12)} •{' '}
                                            {formatDistanceToNow(referencedPost.createdAt, { addSuffix: true })}
                                        </p>
                                    </div>
                                </Link>
                                <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                                    💡 Click to view the referenced post
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Problem Link */}
                    {post.problemLink && (
                        <div className="mb-4">
                            <a
                                href={post.problemLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-retro-accent hover:underline"
                            >
                                🔗 View Problem
                            </a>
                        </div>
                    )}

                    {/* Image */}
                    {post.imageUrl && (
                        <div className="mb-4">
                            <img
                                src={post.imageUrl}
                                alt="Post image"
                                className="max-w-full border-2 border-gray-300"
                                onError={(e) => e.target.style.display = 'none'}
                            />
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-300">
                        <button
                            onClick={handleUpvote}
                            className="btn-retro"
                        >
                            ⬆️ Upvote ({post.upvotes})
                        </button>

                        <button
                            onClick={handleCopyId}
                            className="btn-retro"
                            title="Copy post ID to reference in another post"
                        >
                            🔗 Copy ID
                        </button>

                        {isAuthor && (
                            <>
                                <Link
                                    to={`/edit/${post.id}`}
                                    className="btn-retro"
                                >
                                    ✏️ Edit
                                </Link>
                                <button
                                    onClick={handleDelete}
                                    className="btn-retro bg-red-100 hover:bg-red-200"
                                >
                                    🗑️ Delete
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Comments Section */}
            <div className="post-card">
                <div className="bg-gray-100 border-b border-gray-300 px-6 py-3">
                    <h2 className="font-bold text-lg">
                        💬 Comments ({comments.length})
                    </h2>
                </div>

                <div className="p-6">
                    {/* Comment Form */}
                    <form onSubmit={handleAddComment} className="mb-6">
                        <label className="block font-semibold mb-2">
                            Add a comment:
                        </label>
                        <textarea
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Share your thoughts..."
                            rows={3}
                            className="input-retro mb-3"
                            required
                        />
                        <button
                            type="submit"
                            disabled={submittingComment}
                            className="btn-retro-success"
                        >
                            {submittingComment ? 'Posting...' : 'Post Comment'}
                        </button>
                    </form>

                    {/* Comments List */}
                    {comments.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">
                            No comments yet. Be the first to comment!
                        </p>
                    ) : (
                        <div className="space-y-4">
                            {comments.map(comment => (
                                <div key={comment.id} className="panel-retro p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-semibold text-sm">
                                            👤 {comment.authorId?.substring(0, 12)}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                                        </span>
                                    </div>
                                    <p className="text-gray-700 whitespace-pre-wrap">
                                        {comment.content}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}