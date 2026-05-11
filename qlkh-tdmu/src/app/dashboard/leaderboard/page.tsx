'use client';

import { useEffect, useState } from 'react';
import { STATUS_MAP } from '@/lib/utils';

interface LeaderboardTopic {
  id: string;
  title: string;
  viewCount: number;
  year: number;
  status: string;
  owner: { name: string };
  department?: { name: string };
  avgScore?: number;
  _count?: { comments: number; members: number };
}

interface LeaderboardData {
  topViewed: LeaderboardTopic[];
  topRated: LeaderboardTopic[];
  recentCompleted: LeaderboardTopic[];
  stats: { totalCompleted: number; totalInProgress: number; totalTopics: number };
}

const medals = ['🥇', '🥈', '🥉'];

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'views' | 'rated' | 'completed'>('views');

  useEffect(() => {
    fetch('/api/leaderboard')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>🏆</div>
        <p>Đang tải bảng vinh danh...</p>
      </div>
    </div>
  );

  const renderTopicCard = (topic: LeaderboardTopic, index: number, showScore = false) => (
    <div
      key={topic.id}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 20px',
        background: index < 3 ? `rgba(20, 184, 166, ${0.08 - index * 0.02})` : 'var(--bg-glass)',
        border: `1px solid ${index < 3 ? 'rgba(20, 184, 166, 0.2)' : 'var(--border-color)'}`,
        borderRadius: 'var(--radius-md)',
        transition: 'var(--transition)',
        cursor: 'pointer',
      }}
      onClick={() => window.location.href = `/dashboard/topics/${topic.id}`}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-glow)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: index < 3 ? 'var(--accent-gradient)' : 'var(--bg-glass-hover)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: index < 3 ? 22 : 14, fontWeight: 700,
        color: index < 3 ? 'white' : 'var(--text-muted)',
        flexShrink: 0, border: '1px solid var(--border-color)',
      }}>
        {index < 3 ? medals[index] : `#${index + 1}`}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontWeight: 600, fontSize: 14, color: 'var(--text-primary)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {topic.title}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          fontSize: 12, color: 'var(--text-muted)', marginTop: 4,
        }}>
          <span>👤 {topic.owner?.name}</span>
          {topic.department && <span>🏢 {topic.department.name}</span>}
          <span>📅 {topic.year}</span>
        </div>
      </div>

      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        {showScore && topic.avgScore !== undefined ? (
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-primary)' }}>
              {topic.avgScore.toFixed(1)}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>điểm TB</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent-primary)' }}>
              {topic.viewCount || 0}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>lượt xem</div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <style jsx>{`
        @keyframes countUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .tab-btn {
          padding: 10px 20px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
          background: transparent;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .tab-btn:hover { background: var(--bg-glass-hover); }
        .tab-btn.active {
          background: var(--accent-gradient);
          color: white;
          border-color: transparent;
          box-shadow: 0 4px 15px rgba(20, 184, 166, 0.28);
        }
      `}</style>

      <div className="page-header">
        <div>
          <h1>🏆 Bảng Vinh danh</h1>
          <p>Những đề tài NCKH xuất sắc nhất</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="stat-icon green">🎓</div>
          <div className="stat-info">
            <h3>{data?.stats.totalCompleted || 0}</h3>
            <p>Đã hoàn thành</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🔬</div>
          <div className="stat-info">
            <h3>{data?.stats.totalInProgress || 0}</h3>
            <p>Đang nghiên cứu</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📋</div>
          <div className="stat-info">
            <h3>{data?.stats.totalTopics || 0}</h3>
            <p>Tổng đề tài</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button className={`tab-btn ${activeTab === 'views' ? 'active' : ''}`} onClick={() => setActiveTab('views')}>
          👀 Xem nhiều nhất
        </button>
        <button className={`tab-btn ${activeTab === 'rated' ? 'active' : ''}`} onClick={() => setActiveTab('rated')}>
          ⭐ Đánh giá cao
        </button>
        <button className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`} onClick={() => setActiveTab('completed')}>
          ✅ Hoàn thành gần đây
        </button>
      </div>

      {/* Content */}
      <div className="glass-card" style={{ cursor: 'default' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {activeTab === 'views' && (
            data?.topViewed && data.topViewed.length > 0
              ? data.topViewed.map((t, i) => renderTopicCard(t, i))
              : <EmptyLeaderboard />
          )}
          {activeTab === 'rated' && (
            data?.topRated && data.topRated.length > 0
              ? data.topRated.map((t, i) => renderTopicCard(t, i, true))
              : <EmptyLeaderboard />
          )}
          {activeTab === 'completed' && (
            data?.recentCompleted && data.recentCompleted.length > 0
              ? data.recentCompleted.map((t, i) => renderTopicCard(t, i))
              : <EmptyLeaderboard />
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyLeaderboard() {
  return (
    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🏅</div>
      <h3 style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 6 }}>Chưa có đề tài nào</h3>
      <p style={{ fontSize: 13 }}>Các đề tài xuất sắc sẽ xuất hiện ở đây</p>
    </div>
  );
}
