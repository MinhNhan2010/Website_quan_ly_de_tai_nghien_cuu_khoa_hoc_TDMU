'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { STATUS_MAP, formatDate } from '@/lib/utils';

export default function ApproveTopicsPage() {
  const { data: session } = useSession();
  const [topics, setTopics] = useState<any[]>([]);
  const [lecturers, setLecturers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [approvalForm, setApprovalForm] = useState({
    decision: 'APPROVED' as 'APPROVED' | 'REJECTED',
    advisorId: '',
    feedback: '',
  });
  const [tab, setTab] = useState<'pending' | 'processed'>('pending');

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

  const fetchLecturers = async () => {
    try {
      const res = await fetch('/api/lecturers');
      const data = await res.json();
      setLecturers(Array.isArray(data) ? data : []);
    } catch {
      setLecturers([]);
    }
  };

  useEffect(() => { fetchTopics(); fetchLecturers(); }, []);

  const pendingTopics = topics.filter(t => t.status === 'PROPOSED');
  const processedTopics = topics.filter(t => t.status !== 'PROPOSED');

  const openApproval = (topic: any) => {
    setSelectedTopic(topic);
    setApprovalForm({ decision: 'APPROVED', advisorId: '', feedback: '' });
  };

  const handleApproval = async () => {
    if (!selectedTopic) return;
    if (approvalForm.decision === 'APPROVED' && !approvalForm.advisorId) {
      return alert('Vui lòng chọn giảng viên hướng dẫn khi phê duyệt');
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/topic-registrations/${selectedTopic.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(approvalForm),
      });
      if (res.ok) {
        setSelectedTopic(null);
        fetchTopics();
      } else {
        const err = await res.json();
        alert(err.error || 'Có lỗi xảy ra');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>📋 Duyệt Đề tài Sinh viên</h1>
          <p>Xét duyệt đề tài nghiên cứu đăng ký bởi sinh viên và phân bổ giảng viên hướng dẫn</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Tổng đăng ký', value: topics.length, icon: '📋', color: '#0ea5e9' },
          { label: 'Chờ duyệt', value: pendingTopics.length, icon: '⏳', color: '#f59e0b' },
          { label: 'Đã duyệt', value: topics.filter(t => t.status === 'IN_PROGRESS' || t.status === 'COMPLETED').length, icon: '✅', color: '#10b981' },
          { label: 'Đã từ chối', value: topics.filter(t => t.status === 'REJECTED').length, icon: '❌', color: '#ef4444' },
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

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--bg-glass)', borderRadius: 12, padding: 4, border: '1px solid var(--border-color)', width: 'fit-content' }}>
        {[
          { key: 'pending' as const, label: `⏳ Chờ duyệt (${pendingTopics.length})` },
          { key: 'processed' as const, label: `📁 Đã xử lý (${processedTopics.length})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
              background: tab === t.key ? 'var(--accent-primary)' : 'transparent',
              color: tab === t.key ? '#fff' : 'var(--text-secondary)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Topic List */}
      {tab === 'pending' && (
        pendingTopics.length === 0 ? (
          <div className="glass-card empty-state" style={{ cursor: 'default' }}>
            <div style={{ fontSize: 48 }}>✅</div>
            <h3>Không có đề tài chờ duyệt</h3>
            <p>Tất cả đề tài đã được xử lý</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {pendingTopics.map(topic => (
              <div key={topic.id} className="glass-card" style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>
                      {topic.title}
                    </h3>
                    {topic.description && (
                      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
                        {topic.description}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-secondary)' }}>
                      <span>👤 <strong>{topic.owner?.name}</strong> ({topic.owner?.email})</span>
                      {topic.field && <span>🔬 {topic.field}</span>}
                      <span>📅 Năm {topic.year}</span>
                      {topic.department && <span>🏛️ {topic.department.name}</span>}
                      <span>📆 Đăng ký: {formatDate(topic.createdAt)}</span>
                    </div>
                  </div>
                  <button className="btn btn-primary" onClick={() => openApproval(topic)}>
                    ✅ Xét duyệt
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'processed' && (
        processedTopics.length === 0 ? (
          <div className="glass-card empty-state" style={{ cursor: 'default' }}>
            <div style={{ fontSize: 48 }}>📂</div>
            <h3>Chưa có đề tài nào đã xử lý</h3>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 0, cursor: 'default' }}>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th>Tên đề tài</th>
                    <th>Sinh viên</th>
                    <th>GVHD</th>
                    <th>Lĩnh vực</th>
                    <th>Trạng thái</th>
                    <th>Ngày đăng ký</th>
                  </tr>
                </thead>
                <tbody>
                  {processedTopics.map((topic, idx) => (
                    <tr key={topic.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 500, color: 'var(--text-primary)', maxWidth: 280 }}>{topic.title}</td>
                      <td>{topic.owner?.name}</td>
                      <td>{topic.advisor?.name || '—'}</td>
                      <td>{topic.field || '—'}</td>
                      <td>
                        <span className={`badge badge-${topic.status.toLowerCase().replace('_', '-')}`}>
                          {STATUS_MAP[topic.status]?.label || topic.status}
                        </span>
                      </td>
                      <td>{formatDate(topic.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* Modal Xét duyệt */}
      {selectedTopic && (
        <div className="modal-overlay" onClick={() => setSelectedTopic(null)}>
          <div className="modal-content wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📋 Xét duyệt Đề tài Sinh viên</h2>
              <button className="modal-close" onClick={() => setSelectedTopic(null)}>✕</button>
            </div>

            {/* Thông tin đề tài */}
            <div style={{
              padding: '16px 20px', borderRadius: 12, marginBottom: 20,
              background: 'var(--bg-glass)', border: '1px solid var(--border-color)',
            }}>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>
                {selectedTopic.title}
              </div>
              {selectedTopic.description && (
                <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8, lineHeight: 1.6 }}>
                  {selectedTopic.description}
                </p>
              )}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-secondary)' }}>
                <span>👤 <strong>{selectedTopic.owner?.name}</strong></span>
                {selectedTopic.field && <span>🔬 {selectedTopic.field}</span>}
                <span>📅 {selectedTopic.year}</span>
                {selectedTopic.department && <span>🏛️ {selectedTopic.department.name}</span>}
              </div>
            </div>

            {/* Quyết định */}
            <div className="form-group">
              <label className="form-label">Quyết định <span className="required">*</span></label>
              <div style={{ display: 'flex', gap: 12 }}>
                {[
                  { val: 'APPROVED' as const, label: '✅ Phê duyệt', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
                  { val: 'REJECTED' as const, label: '❌ Từ chối', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
                ].map(opt => (
                  <button
                    key={opt.val}
                    onClick={() => setApprovalForm({ ...approvalForm, decision: opt.val })}
                    style={{
                      flex: 1, padding: '14px 20px', borderRadius: 12, cursor: 'pointer',
                      fontFamily: 'inherit', fontSize: 15, fontWeight: 600, transition: 'all 0.2s',
                      border: approvalForm.decision === opt.val
                        ? `2px solid ${opt.color}` : '2px solid var(--border-color)',
                      background: approvalForm.decision === opt.val ? opt.bg : 'transparent',
                      color: approvalForm.decision === opt.val ? opt.color : 'var(--text-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chọn GVHD (chỉ khi phê duyệt) */}
            {approvalForm.decision === 'APPROVED' && (
              <div className="form-group">
                <label className="form-label">
                  Phân bổ Giảng viên hướng dẫn <span className="required">*</span>
                </label>
                <select
                  className="form-control"
                  value={approvalForm.advisorId}
                  onChange={e => setApprovalForm({ ...approvalForm, advisorId: e.target.value })}
                >
                  <option value="">-- Chọn giảng viên --</option>
                  {lecturers.map(l => (
                    <option key={l.id} value={l.id}>
                      {l.name} {l.department ? `(${l.department.name})` : ''} - {l.email}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Nhận xét */}
            <div className="form-group">
              <label className="form-label">Nhận xét / Phản hồi</label>
              <textarea
                className="form-control"
                value={approvalForm.feedback}
                onChange={e => setApprovalForm({ ...approvalForm, feedback: e.target.value })}
                placeholder="Nhập nhận xét cho sinh viên (không bắt buộc)..."
                style={{ minHeight: 80 }}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedTopic(null)}>Hủy</button>
              <button
                className={`btn ${approvalForm.decision === 'APPROVED' ? 'btn-primary' : 'btn-danger'}`}
                onClick={handleApproval}
                disabled={submitting}
              >
                {submitting ? '⏳ Đang xử lý...' : (approvalForm.decision === 'APPROVED' ? '✅ Phê duyệt & Phân bổ GVHD' : '❌ Từ chối đề tài')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
