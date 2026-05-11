'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { STATUS_MAP, formatDate } from '@/lib/utils';

export default function TopicRegistrationPage() {
  const { data: session } = useSession();
  const [topics, setTopics] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', field: '', year: '2026',
    startDate: '', endDate: '', departmentId: '',
  });

  const fetchTopics = async () => {
    try {
      const res = await fetch('/api/topic-registrations');
      const data = await res.json();
      setTopics(Array.isArray(data) ? data : []);
    } catch {
      setTopics([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTopics(); }, []);
  useEffect(() => {
    fetch('/api/departments').then(r => r.json()).then(setDepartments).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!form.title.trim()) return alert('Vui lòng nhập tên đề tài');
    setSubmitting(true);
    try {
      const res = await fetch('/api/topic-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowModal(false);
        setForm({ title: '', description: '', field: '', year: '2026', startDate: '', endDate: '', departmentId: '' });
        fetchTopics();
      } else {
        const err = await res.json();
        alert(err.error || 'Có lỗi xảy ra');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusStyle = (status: string) => {
    const map: Record<string, { bg: string; color: string; border: string }> = {
      PROPOSED: { bg: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', border: 'rgba(245, 158, 11, 0.3)' },
      IN_PROGRESS: { bg: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', border: 'rgba(139, 92, 246, 0.3)' },
      COMPLETED: { bg: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: 'rgba(16, 185, 129, 0.3)' },
      REJECTED: { bg: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.3)' },
      REVIEWING: { bg: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: 'rgba(59, 130, 246, 0.3)' },
    };
    return map[status] || map.PROPOSED;
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📝 Đăng ký Đề tài NCKH</h1>
          <p>Đăng ký đề tài nghiên cứu khoa học và theo dõi trạng thái xét duyệt</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          ➕ Đăng ký đề tài mới
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Tổng đề tài', value: topics.length, icon: '📋', color: '#0ea5e9' },
          { label: 'Chờ duyệt', value: topics.filter(t => t.status === 'PROPOSED').length, icon: '⏳', color: '#f59e0b' },
          { label: 'Đã duyệt', value: topics.filter(t => t.status === 'IN_PROGRESS').length, icon: '✅', color: '#10b981' },
          { label: 'Bị từ chối', value: topics.filter(t => t.status === 'REJECTED').length, icon: '❌', color: '#ef4444' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card" style={{ cursor: 'default', padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ fontSize: 32, lineHeight: 1 }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: stat.color, lineHeight: 1.1 }}>{stat.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Topic List */}
      {topics.length === 0 ? (
        <div className="glass-card empty-state" style={{ cursor: 'default' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📄</div>
          <h3>Chưa có đề tài nào</h3>
          <p>Hãy đăng ký đề tài nghiên cứu để bắt đầu!</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>
            ➕ Đăng ký ngay
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {topics.map((topic) => {
            const ss = getStatusStyle(topic.status);
            return (
              <div key={topic.id} className="glass-card" style={{ cursor: 'default', transition: 'transform 0.2s, box-shadow 0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: 17, fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                        {topic.title}
                      </h3>
                      <span style={{
                        padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                        background: ss.bg, color: ss.color, border: `1px solid ${ss.border}`,
                      }}>
                        {STATUS_MAP[topic.status]?.label || topic.status}
                      </span>
                    </div>

                    {topic.description && (
                      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
                        {topic.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-secondary)' }}>
                      {topic.field && <span>🔬 {topic.field}</span>}
                      <span>📅 Năm {topic.year}</span>
                      {topic.department && <span>🏛️ {topic.department.name}</span>}
                      <span>📆 Đăng ký: {formatDate(topic.createdAt)}</span>
                    </div>

                    {/* Hiển thị GVHD nếu đã được phân bổ */}
                    {topic.advisor && (
                      <div style={{
                        marginTop: 12, padding: '10px 16px', borderRadius: 10,
                        background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)',
                        display: 'flex', alignItems: 'center', gap: 10, fontSize: 14,
                      }}>
                        <span style={{ fontSize: 18 }}>👨‍🏫</span>
                        <div>
                          <div style={{ fontWeight: 600, color: '#10b981' }}>Giảng viên hướng dẫn</div>
                          <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                            {topic.advisor.name} ({topic.advisor.email})
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Đăng ký */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📝 Đăng ký Đề tài Nghiên cứu Khoa học</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <div style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
              background: 'rgba(14, 165, 233, 0.08)', border: '1px solid rgba(14, 165, 233, 0.2)',
              fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6,
            }}>
              💡 Đề tài sau khi đăng ký sẽ được gửi đến Admin để xét duyệt. Bạn sẽ nhận thông báo khi đề tài được phê duyệt hoặc từ chối.
            </div>

            <div className="form-row">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Tên đề tài <span className="required">*</span></label>
                <input
                  className="form-control"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="Nhập tên đề tài nghiên cứu..."
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mô tả đề tài</label>
              <textarea
                className="form-control"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Mô tả mục tiêu, phương pháp nghiên cứu, kết quả mong đợi..."
                style={{ minHeight: 100 }}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Lĩnh vực nghiên cứu</label>
                <input
                  className="form-control"
                  value={form.field}
                  onChange={e => setForm({ ...form, field: e.target.value })}
                  placeholder="VD: Trí tuệ nhân tạo, IoT..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Năm</label>
                <input
                  className="form-control"
                  type="number"
                  value={form.year}
                  onChange={e => setForm({ ...form, year: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Khoa/Viện</label>
                <select
                  className="form-control"
                  value={form.departmentId}
                  onChange={e => setForm({ ...form, departmentId: e.target.value })}
                >
                  <option value="">-- Chọn --</option>
                  {departments.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Ngày bắt đầu (dự kiến)</label>
                <input
                  className="form-control"
                  type="date"
                  value={form.startDate}
                  onChange={e => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Ngày kết thúc (dự kiến)</label>
                <input
                  className="form-control"
                  type="date"
                  value={form.endDate}
                  onChange={e => setForm({ ...form, endDate: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                {submitting ? '⏳ Đang gửi...' : '📤 Gửi đăng ký'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
