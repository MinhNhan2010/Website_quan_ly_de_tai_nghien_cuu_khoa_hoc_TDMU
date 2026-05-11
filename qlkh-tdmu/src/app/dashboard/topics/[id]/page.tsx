'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { STATUS_MAP, formatDate, formatDateTime } from '@/lib/utils';
import dynamic from 'next/dynamic';

const CommentSection = dynamic(() => import('@/components/CommentSection'), { ssr: false });
const TopicQRCode = dynamic(() => import('@/components/TopicQRCode'), { ssr: false });
const CitationModal = dynamic(() => import('@/components/CitationModal'), { ssr: false });

export default function TopicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [topic, setTopic] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCitation, setShowCitation] = useState(false);

  const topicId = params.id as string;

  useEffect(() => {
    if (!topicId) return;
    fetch(`/api/topics/${topicId}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setLoading(false); return; }
        setTopic(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [topicId]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>📄</div>
        <p>Đang tải đề tài...</p>
      </div>
    </div>
  );

  if (!topic) return (
    <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
      <h3 style={{ fontSize: 18, color: 'var(--text-secondary)' }}>Không tìm thấy đề tài</h3>
      <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => router.push('/dashboard/topics')}>
        ← Quay lại danh sách
      </button>
    </div>
  );

  return (
    <div>
      <style jsx>{`
        .detail-grid { display: grid; grid-template-columns: 1fr 320px; gap: 24px; }
        .info-row { display: flex; gap: 12px; margin-bottom: 12px; }
        .info-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); font-weight: 600; min-width: 100px; }
        .info-value { font-size: 14px; color: var(--text-secondary); }
        .member-chip {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 8px 14px; border-radius: var(--radius-sm);
          background: var(--bg-glass); border: 1px solid var(--border-color);
          font-size: 13px; color: var(--text-secondary);
        }
        .member-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--accent-gradient);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; color: white;
        }
        @media (max-width: 900px) {
          .detail-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => router.push('/dashboard/topics')}
          style={{ marginBottom: 16 }}
        >
          ← Quay lại danh sách
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{
              fontSize: 24, fontWeight: 700, lineHeight: 1.4,
              background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              {topic.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
              <span className={`badge badge-${topic.status.toLowerCase().replace('_', '-')}`}>
                {STATUS_MAP[topic.status]?.label || topic.status}
              </span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👤 {topic.owner?.name}</span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>📅 {topic.year}</span>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👁️ {topic.viewCount || 0} lượt xem</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={() => setShowCitation(true)}>
              📎 Trích dẫn
            </button>
          </div>
        </div>
      </div>

      <div className="detail-grid">
        {/* Main Content */}
        <div>
          {/* Description */}
          {topic.description && (
            <div className="glass-card animate-fade-up" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.1s' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>📝 Mô tả đề tài</h3>
              <p style={{
                fontSize: 'var(--font-size-base, 14px)', lineHeight: 1.8,
                color: 'var(--text-secondary)', whiteSpace: 'pre-wrap',
              }}>
                {topic.description}
              </p>
            </div>
          )}

          {/* Details */}
          <div className="glass-card animate-fade-up" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.2s' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>📋 Thông tin chi tiết</h3>
            <div className="info-row">
              <span className="info-label">Lĩnh vực</span>
              <span className="info-value">{topic.field || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Khoa/Viện</span>
              <span className="info-value">{topic.department?.name || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">GV Hướng dẫn</span>
              <span className="info-value">{topic.advisor?.name || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Kinh phí</span>
              <span className="info-value">
                {topic.budget ? `${topic.budget.toLocaleString('vi-VN')} VNĐ` : '—'}
              </span>
            </div>
            <div className="info-row">
              <span className="info-label">Thời gian</span>
              <span className="info-value">
                {topic.startDate ? formatDate(topic.startDate) : '—'} → {topic.endDate ? formatDate(topic.endDate) : '—'}
              </span>
            </div>
            {topic.keywords && (
              <div className="info-row">
                <span className="info-label">Từ khóa</span>
                <span className="info-value">
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {topic.keywords.split(',').map((kw: string, i: number) => (
                      <span key={i} style={{
                        padding: '2px 10px', borderRadius: 12, fontSize: 12,
                        background: 'rgba(20, 184, 166, 0.1)', color: 'var(--accent-primary)',
                        border: '1px solid rgba(20, 184, 166, 0.2)',
                      }}>
                        {kw.trim()}
                      </span>
                    ))}
                  </div>
                </span>
              </div>
            )}
          </div>

          {/* Video Pitching */}
          {topic.videoUrl && (
            <div className="glass-card animate-fade-up" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.3s' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>🎥 Video Pitching</h3>
              <div style={{
                position: 'relative', paddingBottom: '56.25%', height: 0,
                borderRadius: 'var(--radius-md)', overflow: 'hidden',
              }}>
                <iframe
                  src={getEmbedUrl(topic.videoUrl)}
                  style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    border: 'none',
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Members */}
          {topic.members && topic.members.length > 0 && (
            <div className="glass-card animate-fade-up" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.4s' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>👥 Thành viên nhóm</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {topic.members.map((m: any) => (
                  <div key={m.id} className="member-chip">
                    <div className="member-avatar">
                      {m.user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>{m.user.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {m.role === 'LEADER' ? '👑 Trưởng nhóm' : 'Thành viên'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {topic.reviews && topic.reviews.length > 0 && (
            <div className="glass-card animate-fade-up" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.5s' }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>📊 Đánh giá phản biện</h3>
              {topic.reviews.map((r: any) => (
                <div key={r.id} style={{
                  padding: 14, marginBottom: 10, borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 500, fontSize: 13 }}>👤 {r.reviewer?.name}</span>
                    {r.score && (
                      <span style={{
                        fontWeight: 700, color: 'var(--accent-primary)', fontSize: 15,
                      }}>
                        {r.score}/10
                      </span>
                    )}
                  </div>
                  {r.comment && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                      {r.comment}
                    </p>
                  )}
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                    {formatDateTime(r.reviewedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Comments */}
          <div className="glass-card animate-fade-up" style={{ cursor: 'default', animationDelay: '0.6s' }}>
            <CommentSection topicId={topicId} />
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* QR Code */}
          <div className="glass-card animate-scale-in" style={{ cursor: 'default', marginBottom: 20, textAlign: 'center', animationDelay: '0.2s' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>📱 QR Code chia sẻ</h3>
            <TopicQRCode topicId={topicId} topicTitle={topic.title} />
          </div>

          {/* Quick stats */}
          <div className="glass-card animate-scale-in" style={{ cursor: 'default', marginBottom: 20, animationDelay: '0.4s' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>📊 Thống kê</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <StatRow icon="👁️" label="Lượt xem" value={topic.viewCount || 0} />
              <StatRow icon="💬" label="Bình luận" value={topic.comments?.length || 0} />
              <StatRow icon="👥" label="Thành viên" value={topic.members?.length || 0} />
              <StatRow icon="📝" label="Đánh giá" value={topic.reviews?.length || 0} />
            </div>
          </div>

          {/* Quick Citation */}
          <div className="glass-card animate-scale-in" style={{ cursor: 'default', animationDelay: '0.6s' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>📎 Trích dẫn nhanh</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
              Tự động tạo trích dẫn theo chuẩn APA, MLA, IEEE
            </p>
            <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => setShowCitation(true)}>
              📋 Tạo trích dẫn
            </button>
          </div>
        </div>
      </div>

      {/* Citation Modal */}
      <CitationModal isOpen={showCitation} onClose={() => setShowCitation(false)} topic={topic} />
    </div>
  );
}

function StatRow({ icon, label, value }: { icon: string; label: string; value: number }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '8px 12px', borderRadius: 'var(--radius-sm)',
      background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
    }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{icon} {label}</span>
      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

function getEmbedUrl(url: string): string {
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return url;
}
