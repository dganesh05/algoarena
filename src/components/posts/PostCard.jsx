import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export default function PostCard({ post }) {
    const getSentimentEmoji = (sentiment) => {
        if (sentiment === 'POSITIVE') return '😊';
        if (sentiment === 'NEGATIVE') return '😟';
        return '😐';
    };
    
    const platformLabel = post.platform || 'LeetCode';
    const upvotes = post.upvotes ?? 0;
    const comments = post.commentCount ?? 0;

    return (
        <Link
            to={`/post/${post.id}`}
            className="block rounded-[22px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(0,140,159,0.35)] transition-shadow"
        >
            <article className="post-card">
                <div className="post-header">
                    <div className="flex items-center gap-3" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className="text-2xl">{getSentimentEmoji(post.sentiment)}</span>
                        <span className="text-sm font-semibold">{platformLabel}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-semibold" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span className="stat-pill">⬆️ {upvotes}</span>
                        <span className="stat-pill">💬 {comments}</span>
                    </div>
                </div>

                <div className="post-body">
                    <h2 className="text-xl font-bold text-retro-active leading-snug">
                        {post.title}
                    </h2>

                    {post.topics && post.topics.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {post.topics.map(topic => (
                                <span key={topic} className="badge-retro">
                                    {topic}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                <div className="post-footer">
                    <div className="stats-bar text-sm">
                        <span>👤 {post.authorId?.substring(0, 12)}</span>
                        <span>•</span>
                        <span>🕐 {formatDistanceToNow(post.createdAt, { addSuffix: true })}</span>
                    </div>
                    <span className="post-meta-link text-sm">
                        Open Thread →
                    </span>
                </div>
            </article>
        </Link>
    );
}