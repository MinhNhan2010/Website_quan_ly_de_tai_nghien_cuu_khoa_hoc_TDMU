'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { STATUS_MAP } from '@/lib/utils';
import Link from 'next/link';

export default function TopicsPage() {
  const { data: session } = useSession();
  const [topics, setTopics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTopic, setEditTopic] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [form, setForm] = useState({
    title: '', description: '', field: '', year: '2026',
    budget: '', startDate: '', endDate: '', departmentId: '',
  });

  const userRole = (session?.user as any)?.role;

  const fetchTopics = () => {
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);
    if (yearFilter) params.set('year', yearFilter);
    if (deptFilter) params.set('departmentId', deptFilter);
    fetch(`/api/topics?${params}`)
      .then(r => r.json())
      .then(data => { setTopics(data); setLoading(false); });
  };

  useEffect(() => { fetchTopics(); }, [statusFilter, yearFilter, deptFilter]);
  useEffect(() => {
    fetch('/api/departments').then(r => r.json()).then(setDepartments).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchTopics(); };

  const openCreate = () => {
    setEditTopic(null);
    setForm({ title: '', description: '', field: '', year: '2026', budget: '', startDate: '', endDate: '', departmentId: '' });
    setShowModal(true);
  };

  const openEdit = (topic: any) => {
    setEditTopic(topic);
    setForm({
      title: topic.title, description: topic.description || '',
      field: topic.field || '', year: String(topic.year),
      budget: topic.budget ? String(topic.budget) : '',
      startDate: topic.startDate ? topic.startDate.split('T')[0] : '',
      endDate: topic.endDate ? topic.endDate.split('T')[0] : '',
      departmentId: topic.departmentId || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async () => {
    const url = editTopic ? `/api/topics/${editTopic.id}` : '/api/topics';
    const method = editTopic ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setShowModal(false);
    fetchTopics();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa đề tài này?')) return;
    await fetch(`/api/topics/${id}`, { method: 'DELETE' });
    fetchTopics();
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch(`/api/topics/${id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchTopics();
  };

  // === EXPORT FUNCTIONS ===
  const exportToExcel = async () => {
    const XLSX = (await import('xlsx')).default;
    const data = topics.map((t, i) => ({
      'STT': i + 1,
      'Tên đề tài': t.title,
      'Lĩnh vực': t.field || '',
      'Chủ nhiệm': t.owner?.name || '',
      'Năm': t.year,
      'Trạng thái': STATUS_MAP[t.status]?.label || t.status,
      'Khoa/Viện': t.department?.name || '',
      'Kinh phí': t.budget || 0,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [
      { wch: 5 }, { wch: 50 }, { wch: 20 }, { wch: 25 }, { wch: 8 }, { wch: 18 }, { wch: 25 }, { wch: 15 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Đề tài NCKH');
    XLSX.writeFile(wb, `De_tai_NCKH_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF({ orientation: 'landscape' });

    doc.setFontSize(16);
    doc.text('DANH SACH DE TAI NGHIEN CUU KHOA HOC', doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Ngay xuat: ${new Date().toLocaleDateString('vi-VN')}`, doc.internal.pageSize.getWidth() / 2, 22, { align: 'center' });

    const rows = topics.map((t, i) => [
      i + 1,
      t.title,
      t.field || '',
      t.owner?.name || '',
      t.year,
      STATUS_MAP[t.status]?.label || t.status,
      t.department?.name || '',
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['STT', 'Ten de tai', 'Linh vuc', 'Chu nhiem', 'Nam', 'Trang thai', 'Khoa/Vien']],
      body: rows,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 80 },
        4: { cellWidth: 15, halign: 'center' },
      },
    });

    doc.save(`De_tai_NCKH_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header animate-scale-in">
        <div className="animate-fade-up">
          <h1>Quản lý Đề tài NCKH</h1>
          <p>Danh sách các đề tài nghiên cứu khoa học</p>
        </div>
        <div className="animate-fade-up" style={{ display: 'flex', gap: 8, alignItems: 'center', animationDelay: '0.1s' }}>
          <button className="btn btn-secondary" onClick={exportToExcel} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            📥 Xuất Excel
          </button>
          <button className="btn btn-secondary" onClick={exportToPDF} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            📄 Xuất PDF
          </button>
          {(userRole === 'ADMIN' || userRole === 'LECTURER') && (
            <button className="btn btn-primary" onClick={openCreate}>➕ Tạo đề tài mới</button>
          )}
        </div>
      </div>

      <div className="filter-bar animate-fade-up" style={{ animationDelay: '0.2s' }}>
        <form onSubmit={handleSearch} style={{ flex: 1, display: 'flex', gap: 12 }}>
          <input
            className="search-input form-control"
            placeholder="Tìm kiếm đề tài..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">🔍 Tìm</button>
        </form>
        <select className="filter-select form-control" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="PROPOSED">Đề xuất</option>
          <option value="REVIEWING">Đang xét duyệt</option>
          <option value="IN_PROGRESS">Đang thực hiện</option>
          <option value="COMPLETED">Hoàn thành</option>
          <option value="REJECTED">Từ chối</option>
        </select>
        <select className="filter-select form-control" style={{ width: 'auto' }} value={yearFilter} onChange={e => setYearFilter(e.target.value)}>
          <option value="">Tất cả năm</option>
          {[2026, 2025, 2024, 2023, 2022].map(y => (
            <option key={y} value={String(y)}>{y}</option>
          ))}
        </select>
        <select className="filter-select form-control" style={{ width: 'auto' }} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">Tất cả khoa/viện</option>
          {departments.map((d: any) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {topics.length === 0 ? (
        <div className="glass-card empty-state" style={{ cursor: 'default' }}>
          <h3>Chưa có đề tài nào</h3>
          <p>Hãy tạo đề tài mới để bắt đầu</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, cursor: 'default' }}>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 40 }}>#</th>
                  <th>Tên đề tài</th>
                  <th>Lĩnh vực</th>
                  <th>Chủ nhiệm</th>
                  <th>Năm</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((topic, idx) => (
                  <tr key={topic.id} className="table-row-hover animate-fade-up" style={{ animationDelay: `${0.2 + idx * 0.05}s` }}>
                    <td>{idx + 1}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 300 }}>
                      <Link href={`/dashboard/topics/${topic.id}`} style={{
                        color: 'var(--text-primary)', textDecoration: 'none',
                        transition: 'color 0.2s',
                      }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-primary)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-primary)'}
                      >
                        {topic.title}
                      </Link>
                    </td>
                    <td>{topic.field || '—'}</td>
                    <td>{topic.owner?.name}</td>
                    <td>{topic.year}</td>
                    <td>
                      <span className={`badge badge-${topic.status.toLowerCase().replace('_', '-')}`}>
                        {STATUS_MAP[topic.status]?.label || topic.status}
                      </span>
                    </td>
                    <td>
                      <div className="actions">
                        {(userRole === 'ADMIN' || userRole === 'LECTURER') && (
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(topic)}>✏️</button>
                        )}
                        {userRole === 'ADMIN' && (
                          <>
                            <select
                              className="form-control"
                              style={{ width: 'auto', padding: '4px 8px', fontSize: 11 }}
                              value={topic.status}
                              onChange={e => handleStatusChange(topic.id, e.target.value)}
                            >
                              <option value="PROPOSED">Đề xuất</option>
                              <option value="REVIEWING">Xét duyệt</option>
                              <option value="IN_PROGRESS">Thực hiện</option>
                              <option value="COMPLETED">Hoàn thành</option>
                              <option value="REJECTED">Từ chối</option>
                            </select>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(topic.id)}>🗑️</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content wide" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editTopic ? '✏️ Sửa đề tài' : '➕ Tạo đề tài mới'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-row">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Tên đề tài <span className="required">*</span></label>
                <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Nhập tên đề tài" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mô tả</label>
              <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Mô tả chi tiết đề tài" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Lĩnh vực</label>
                <input className="form-control" value={form.field} onChange={e => setForm({ ...form, field: e.target.value })} placeholder="VD: Trí tuệ nhân tạo" />
              </div>
              <div className="form-group">
                <label className="form-label">Năm</label>
                <input className="form-control" type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Kinh phí (VNĐ)</label>
                <input className="form-control" type="number" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} placeholder="0" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Ngày bắt đầu</label>
                <input className="form-control" type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Ngày kết thúc</label>
                <input className="form-control" type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Khoa/Viện</label>
                <select className="form-control" value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}>
                  <option value="">-- Chọn --</option>
                  {departments.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {editTopic ? '💾 Cập nhật' : '➕ Tạo đề tài'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
