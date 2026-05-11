'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatDateTime } from '@/lib/utils';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: { id: string; name: string; role: string };
  parentId: string | null;
  replies?: Comment[];
}

interface CommentSectionProps {
  topicId: string;
}

export default function CommentSection({ topicId }: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = () => {
    fetch(`/api/comments?topicId=${topicId}`)
      .then(r => r.json())
      .then(data => { setComments(data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchComments(); }, [topicId]);

  const handleSubmit = async (parentId?: string) => {
    const content = parentId ? replyContent : newComment;
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, content: content.trim(), parentId: parentId || null }),
      });
      if (parentId) {
        setReplyContent('');
        setReplyTo(null);
      } else {
        setNewComment('');
      }
      fetchComments();
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  const roleColor: Record<string, string> = {
    ADMIN: '#f43f5e',
    LECTURER: '#0ea5e9',
    STUDENT: '#22c55e',
  };

  const roleLabel: Record<string, string> = {
    ADMIN: 'QTV',
    LECTURER: 'GV',
    STUDENT: 'SV',
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <div
      key={comment.id}
      style={{
        padding: isReply ? '12px 16px' : '16px 20px',
        marginLeft: isReply ? 40 : 0,
        marginTop: 12,
        background: isReply ? 'rgba(255,255,255,0.02)' : 'var(--bg-glass)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        transition: 'var(--transition)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: `linear-gradient(135deg, ${roleColor[comment.user.role] || '#64748b'}, ${roleColor[comment.user.role] || '#64748b'}88)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
        }}>
          {comment.user.name.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
              {comment.user.name}
            </span>
            <span style={{
              fontSize: 10, padding: '1px 6px', borderRadius: 8,
              background: `${roleColor[comment.user.role] || '#64748b'}20`,
              color: roleColor[comment.user.role] || '#64748b',
              fontWeight: 600,
            }}>
              {roleLabel[comment.user.role] || comment.user.role}
            </span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {formatDateTime(comment.createdAt)}
          </div>
        </div>
        {!isReply && session && (
          <button
            className="btn btn-secondary btn-sm"
            style={{ fontSize: 11, padding: '3px 10px' }}
            onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
          >
            💬 Trả lời
          </button>
        )}
      </div>

      <p style={{
        fontSize: 'var(--font-size-base, 14px)', lineHeight: 1.7,
        color: 'var(--text-secondary)', margin: 0, whiteSpace: 'pre-wrap',
      }}>
        {comment.content}
      </p>

      {/* Reply input */}
      {replyTo === comment.id && (
        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <input
            className="form-control"
            style={{ flex: 1, fontSize: 13, padding: '8px 12px' }}
            placeholder={`Trả lời ${comment.user.name}...`}
            value={replyContent}
            onChange={e => setReplyContent(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit(comment.id)}
          />
          <button
            className="btn btn-primary btn-sm"
            onClick={() => handleSubmit(comment.id)}
            disabled={submitting || !replyContent.trim()}
          >
            Gửi
          </button>
        </div>
      )}

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div>
          {comment.replies.map(reply => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <div>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        💬 Bình luận & Góp ý
        <span style={{
          fontSize: 12, padding: '2px 10px', borderRadius: 12,
          background: 'var(--bg-glass)', color: 'var(--text-muted)',
        }}>
          {comments.length}
        </span>
      </h3>

      {/* New comment form */}
      {session ? (
        <div style={{
          display: 'flex', gap: 10, marginBottom: 20,
          padding: 16, background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
          }}>
            {session.user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1 }}>
            <textarea
              className="form-control"
              style={{ fontSize: 13, minHeight: 60, marginBottom: 8, resize: 'vertical' }}
              placeholder="Viết bình luận hoặc góp ý..."
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => handleSubmit()}
                disabled={submitting || !newComment.trim()}
              >
                {submitting ? '⏳ Đang gửi...' : '📤 Gửi bình luận'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          padding: 20, textAlign: 'center', color: 'var(--text-muted)',
          background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)', marginBottom: 20,
        }}>
          🔐 Vui lòng đăng nhập để bình luận
        </div>
      )}

      {/* Comments list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          ⏳ Đang tải bình luận...
        </div>
      ) : comments.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: 40, color: 'var(--text-muted)',
          background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
        }}>
          <p style={{ fontSize: 28, marginBottom: 8 }}>💭</p>
          <p>Chưa có bình luận nào. Hãy là người đầu tiên!</p>
        </div>
      ) : (
        <div>{comments.map(comment => renderComment(comment))}</div>
      )}
    </div>
  );
}
