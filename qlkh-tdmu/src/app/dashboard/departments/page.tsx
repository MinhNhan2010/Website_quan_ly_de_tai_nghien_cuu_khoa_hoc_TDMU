'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { DEPT_TYPE_MAP } from '@/lib/utils';

export default function DepartmentsPage() {
  const { data: session } = useSession();
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'KHOA' });

  useEffect(() => {
    fetch('/api/departments')
      .then(r => r.json())
      .then(data => { setDepartments(data); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    await fetch('/api/departments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    setForm({ code: '', name: '', type: 'KHOA' });
    const res = await fetch('/api/departments');
    setDepartments(await res.json());
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Quản lý Khoa / Viện</h1>
          <p>Danh sách các đơn vị trong trường</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ Thêm đơn vị</button>
      </div>

      <div className="glass-card" style={{ padding: 0, cursor: 'default' }}>
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Mã</th>
                <th>Tên đơn vị</th>
                <th>Loại</th>
                <th>Số GV/NV</th>
                <th>Số CTĐT</th>
                <th>Số đề tài</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept, idx) => (
                <tr key={dept.id}>
                  <td>{idx + 1}</td>
                  <td><span className="badge badge-reviewing">{dept.code}</span></td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{dept.name}</td>
                  <td>{DEPT_TYPE_MAP[dept.type] || dept.type}</td>
                  <td>{dept._count?.users || 0}</td>
                  <td>{dept._count?.programs || 0}</td>
                  <td>{dept._count?.topics || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Thêm đơn vị</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Mã đơn vị <span className="required">*</span></label>
              <input className="form-control" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="VD: 047" />
            </div>
            <div className="form-group">
              <label className="form-label">Tên đơn vị <span className="required">*</span></label>
              <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="VD: Viện Công nghệ số" />
            </div>
            <div className="form-group">
              <label className="form-label">Loại</label>
              <select className="form-control" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="BAN">Ban</option>
                <option value="KHOA">Khoa</option>
                <option value="VIEN">Viện</option>
                <option value="TRUONG">Trường</option>
                <option value="TRUNG_TAM">Trung tâm</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSubmit}>💾 Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
