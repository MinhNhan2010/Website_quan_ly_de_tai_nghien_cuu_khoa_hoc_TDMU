'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { STATUS_MAP } from '@/lib/utils';

export default function ReviewsPage() {
  const { data: session } = useSession();
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [reviewForm, setReviewForm] = useState({ score: '', comment: '', decision: 'PENDING' });

  const userRole = (session?.user as any)?.role;

  useEffect(() => {
    fetch('/api/topics?status=PROPOSED')
      .then(r => r.json())
      .then(data => { setTopics(Array.isArray(data) ? data : []); setLoading(false); });
  }, []);

  const handleReview = async () => {
    if (!selectedTopic) return;
    await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topicId: selectedTopic.id,
        score: parseFloat(reviewForm.score) || null,
        comment: reviewForm.comment,
        decision: reviewForm.decision,
      }),
    });

    // Update topic status based on decision
    let newStatus = 'REVIEWING';
    if (reviewForm.decision === 'APPROVED') newStatus = 'IN_PROGRESS';
    if (reviewForm.decision === 'REJECTED') newStatus = 'REJECTED';

    await fetch(`/api/topics/${selectedTopic.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });

    setSelectedTopic(null);
    setReviewForm({ score: '', comment: '', decision: 'PENDING' });
    // Refresh
    const res = await fetch('/api/topics?status=PROPOSED');
    const data = await res.json();
    setTopics(Array.isArray(data) ? data : []);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Xét duyệt Đề tài</h1>
          <p>Danh sách đề tài đang chờ xét duyệt</p>
        </div>
      </div>

      {topics.length === 0 ? (
        <div className="glass-card empty-state" style={{ cursor: 'default' }}>
          <div style={{ fontSize: 48 }}>✅</div>
          <h3>Không có đề tài chờ xét duyệt</h3>
          <p>Tất cả đề tài đã được xử lý</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {topics.map(topic => (
            <div key={topic.id} className="glass-card" style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{topic.title}</h3>
                  {topic.description && (
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
                      {topic.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-secondary)' }}>
                    <span>👤 <strong>{topic.owner?.name}</strong></span>
                    {topic.field && <span>🔬 {topic.field}</span>}
                    <span>📅 {topic.year}</span>
                    {topic.budget && <span>💰 {(topic.budget / 1000000).toFixed(0)}M VNĐ</span>}
                    <span className={`badge badge-${topic.status.toLowerCase().replace('_', '-')}`}>
                      {STATUS_MAP[topic.status]?.label}
                    </span>
                  </div>
                </div>
                {(userRole === 'ADMIN' || userRole === 'LECTURER') && (
                  <button className="btn btn-primary btn-sm" onClick={() => setSelectedTopic(topic)}>
                    ✅ Xét duyệt
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTopic && (
        <div className="modal-overlay" onClick={() => setSelectedTopic(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✅ Xét duyệt đề tài</h2>
              <button className="modal-close" onClick={() => setSelectedTopic(null)}>✕</button>
            </div>
            <div style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', marginBottom: 20, border: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{selectedTopic.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Chủ nhiệm: {selectedTopic.owner?.name}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Điểm đánh giá (0-10)</label>
              <input className="form-control" type="number" min="0" max="10" step="0.5" value={reviewForm.score} onChange={e => setReviewForm({ ...reviewForm, score: e.target.value })} placeholder="VD: 8.5" />
            </div>
            <div className="form-group">
              <label className="form-label">Nhận xét</label>
              <textarea className="form-control" value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Nhập nhận xét của bạn..." />
            </div>
            <div className="form-group">
              <label className="form-label">Quyết định</label>
              <select className="form-control" value={reviewForm.decision} onChange={e => setReviewForm({ ...reviewForm, decision: e.target.value })}>
                <option value="PENDING">Chờ xét duyệt</option>
                <option value="APPROVED">Phê duyệt</option>
                <option value="REJECTED">Từ chối</option>
                <option value="REVISION">Yêu cầu chỉnh sửa</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedTopic(null)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleReview}>💾 Gửi đánh giá</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
