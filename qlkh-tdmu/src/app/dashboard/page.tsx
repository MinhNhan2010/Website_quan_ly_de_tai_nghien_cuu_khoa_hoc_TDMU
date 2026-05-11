'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { formatDateTime, STATUS_MAP, ROLE_MAP } from '@/lib/utils';
import dynamic from 'next/dynamic';

const DashboardCharts = dynamic(() => import('@/components/DashboardCharts'), { ssr: false });

interface DashboardStats {
  totalTopics: number;
  activeTopics: number;
  completedTopics: number;
  pendingReviews: number;
  recentTopics: any[];
  recentNotifications: any[];
  statusDistribution: { name: string; value: number }[];
  departmentDistribution: { name: string; count: number }[];
  yearlyTrend: { year: string; count: number }[];
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((data) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const userRole = (session?.user as any)?.role || 'STUDENT';

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>📊</div>
          <p>Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Xin chào, {session?.user?.name} 👋</h1>
          <p>{ROLE_MAP[userRole]} · Hệ thống Quản lý KH&CN TDMU</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon purple">📋</div>
          <div className="stat-info">
            <h3>{stats?.totalTopics || 0}</h3>
            <p>Tổng đề tài</p>
          </div>
        </div>
        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon blue">🔬</div>
          <div className="stat-info">
            <h3>{stats?.activeTopics || 0}</h3>
            <p>Đang thực hiện</p>
          </div>
        </div>
        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>{stats?.completedTopics || 0}</h3>
            <p>Hoàn thành</p>
          </div>
        </div>
        <div className="stat-card animate-fade-up" style={{ animationDelay: '0.4s' }}>
          <div className="stat-icon amber">⏳</div>
          <div className="stat-info">
            <h3>{stats?.pendingReviews || 0}</h3>
            <p>Chờ xét duyệt</p>
          </div>
        </div>
      </div>

      {/* === BIỂU ĐỒ THỐNG KÊ === */}
      {stats && (
        <DashboardCharts
          statusDistribution={stats.statusDistribution || []}
          departmentDistribution={stats.departmentDistribution || []}
          yearlyTrend={stats.yearlyTrend || []}
        />
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="glass-card" style={{ cursor: 'default' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>📋 Đề tài gần đây</h3>
          {stats?.recentTopics && stats.recentTopics.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stats.recentTopics.map((topic: any, index: number) => (
                <div
                  key={topic.id}
                  className="animate-fade-up"
                  style={{
                    animationDelay: `${0.4 + index * 0.1}s`,
                    padding: '14px 16px',
                    background: 'var(--bg-glass)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 6, color: 'var(--text-primary)' }}>
                    {topic.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span
                      className={`badge badge-${topic.status.toLowerCase().replace('_', '-')}`}
                    >
                      {STATUS_MAP[topic.status]?.label || topic.status}
                    </span>
                    <span>👤 {topic.owner?.name}</span>
                    <span>📅 {topic.year}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state animate-fade-up" style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 3s infinite ease-in-out' }}>📂</div>
              <h3 style={{ fontSize: 16, color: 'var(--text-primary)', marginBottom: 8 }}>Chưa có đề tài</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Các đề tài NCKH sẽ hiển thị ở đây</p>
            </div>
          )}
        </div>

        <div className="glass-card" style={{ cursor: 'default' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>🔔 Thông báo</h3>
          {stats?.recentNotifications && stats.recentNotifications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stats.recentNotifications.map((notif: any, index: number) => (
                <div
                  key={notif.id}
                  className="animate-fade-up"
                  style={{
                    animationDelay: `${0.5 + index * 0.1}s`,
                    padding: '14px 16px',
                    background: notif.read ? 'var(--bg-glass)' : 'rgba(99, 102, 241, 0.05)',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${notif.read ? 'var(--border-color)' : 'rgba(99, 102, 241, 0.15)'}`,
                  }}
                >
                  <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4, color: 'var(--text-primary)' }}>
                    {notif.title}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                    {notif.message}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {formatDateTime(notif.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state animate-fade-up" style={{ textAlign: 'center', padding: '40px 0', animationDelay: '0.2s' }}>
              <div style={{ fontSize: 48, marginBottom: 16, animation: 'float 3s infinite ease-in-out', animationDelay: '0.5s' }}>🔔</div>
              <h3 style={{ fontSize: 16, color: 'var(--text-primary)', marginBottom: 8 }}>Không có thông báo mới</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Bạn đang cập nhật với tất cả tin tức.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
