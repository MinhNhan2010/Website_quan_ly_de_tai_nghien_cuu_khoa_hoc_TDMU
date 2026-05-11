'use client';

import { useEffect, useState, useMemo } from 'react';
import { useSession } from 'next-auth/react';

import { ROLE_MAP } from '@/lib/utils';

interface User {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  departmentId: string | null;
  department: { id: string; name: string } | null;
  createdAt: string;
}

interface Department {
  id: string;
  name: string;
  code: string;
}

const emptyForm = { name: '', email: '', phone: '', role: 'STUDENT', departmentId: '', password: '' };

const PAGE_SIZE = 10;

function getInitials(name: string) {
  return name.split(' ').slice(-2).map(w => w[0]).join('').toUpperCase();
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'badge-completed',
  LECTURER: 'badge-reviewing',
  STUDENT: 'badge-pending',
};

const AVATAR_COLORS: Record<string, string> = {
  ADMIN: 'linear-gradient(135deg,#10b981,#059669)',
  LECTURER: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
  STUDENT: 'linear-gradient(135deg,#f59e0b,#d97706)',
};

export default function UsersPage() {
  const { data: session, update: updateSession } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  // Pagination
  const [page, setPage] = useState(1);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState<{ type: string; message: string } | null>(null);

  const currentUserId = (session?.user as any)?.id;

  useEffect(() => {
    Promise.all([
      fetch('/api/users').then(r => r.json()),
      fetch('/api/departments').then(r => r.json()),
    ]).then(([u, d]) => {
      setUsers(Array.isArray(u) ? u : []);
      setDepartments(Array.isArray(d) ? d : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const showToast = (type: string, message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Stats
  const stats = useMemo(() => ({
    total: users.length,
    admin: users.filter(u => u.role === 'ADMIN').length,
    lecturer: users.filter(u => u.role === 'LECTURER').length,
    student: users.filter(u => u.role === 'STUDENT').length,
  }), [users]);

  // Filtered + paginated
  const filtered = useMemo(() => {
    return users.filter(u => {
      const q = search.toLowerCase();
      const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phone || '').includes(q);
      const matchRole = !roleFilter || u.role === roleFilter;
      const matchDept = !deptFilter || u.departmentId === deptFilter;
      return matchSearch && matchRole && matchDept;
    });
  }, [users, search, roleFilter, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [search, roleFilter, deptFilter]);

  // Open add modal
  const openAddModal = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setFormError('');
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (user: User) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      departmentId: user.departmentId || '',
      password: '',
    });
    setFormError('');
    setShowModal(true);
  };

  // Save (create or update)
  const handleSave = async () => {
    setFormError('');
    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Vui lòng nhập họ tên và email');
      return;
    }
    if (!editingUser && !form.password.trim()) {
      setFormError('Vui lòng nhập mật khẩu cho tài khoản mới');
      return;
    }

    setSaving(true);
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
      const method = editingUser ? 'PUT' : 'POST';
      const body: any = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        role: form.role,
        departmentId: form.departmentId || null,
      };
      if (form.password.trim()) body.password = form.password;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Có lỗi xảy ra');
        setSaving(false);
        return;
      }

      if (editingUser) {
        setUsers(prev => prev.map(u => u.id === data.id ? data : u));
        showToast('success', '✅ Cập nhật tài khoản thành công');
        // Nếu đang sửa chính mình → cập nhật session để sidebar hiện tên mới
        if (editingUser.id === currentUserId) {
          await updateSession({
            name: data.name,
            email: data.email,
            role: data.role,
            departmentId: data.departmentId,
            departmentName: data.department?.name ?? null,
          });
        }
      } else {
        setUsers(prev => [data, ...prev]);
        showToast('success', '✅ Thêm tài khoản thành công');
      }
      setShowModal(false);
    } catch {
      setFormError('Có lỗi xảy ra, vui lòng thử lại');
    }
    setSaving(false);
  };

  // Delete
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/users/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        showToast('error', data.error || 'Có lỗi xảy ra');
        setDeleting(false);
        return;
      }
      setUsers(prev => prev.filter(u => u.id !== deleteTarget.id));
      showToast('success', '🗑️ Đã xóa tài khoản thành công');
      setDeleteTarget(null);
    } catch {
      showToast('error', 'Có lỗi xảy ra khi xóa');
    }
    setDeleting(false);
  };

  const closeModal = () => { setShowModal(false); setFormError(''); };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>👥</div>
        <p style={{ fontSize: 15 }}>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Quản lý Tài khoản</h1>
          <p>Quản lý toàn bộ người dùng trong hệ thống QLKH-TDMU</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal} id="btn-add-user">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
          Thêm tài khoản
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon purple" style={{ fontSize: 22 }}>👥</div>
          <div className="stat-info">
            <h3>{stats.total}</h3>
            <p>Tổng tài khoản</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon green" style={{ fontSize: 22 }}>🛡️</div>
          <div className="stat-info">
            <h3 style={{ color: '#34d399' }}>{stats.admin}</h3>
            <p>Quản trị viên</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon blue" style={{ fontSize: 22 }}>🎓</div>
          <div className="stat-info">
            <h3 style={{ color: '#60a5fa' }}>{stats.lecturer}</h3>
            <p>Giảng viên</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon amber" style={{ fontSize: 22 }}>📚</div>
          <div className="stat-info">
            <h3 style={{ color: '#fbbf24' }}>{stats.student}</h3>
            <p>Sinh viên</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar" style={{ alignItems: 'center' }}>
        <input
          className="search-input"
          style={{ maxWidth: 380 }}
          placeholder="Tìm theo tên, email, SĐT..."
          value={search}
          id="search-users"
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="filter-select"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          id="filter-role"
        >
          <option value="">Tất cả vai trò</option>
          <option value="ADMIN">Quản trị viên</option>
          <option value="LECTURER">Giảng viên</option>
          <option value="STUDENT">Sinh viên</option>
        </select>
        <select
          className="filter-select"
          value={deptFilter}
          onChange={e => setDeptFilter(e.target.value)}
          id="filter-dept"
        >
          <option value="">Tất cả Khoa/Viện</option>
          {departments.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        {(search || roleFilter || deptFilter) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => { setSearch(''); setRoleFilter(''); setDeptFilter(''); }}
          >
            ✕ Xoá bộ lọc
          </button>
        )}
        <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: 13, whiteSpace: 'nowrap' }}>
          {filtered.length} / {users.length} tài khoản
        </span>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 48, textAlign: 'center' }}>#</th>
                <th>Người dùng</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Vai trò</th>
                <th>Khoa / Viện</th>
                <th>Ngày tạo</th>
                <th style={{ textAlign: 'center', width: 140 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div style={{ fontSize: 48, opacity: 0.4, marginBottom: 12 }}>🔍</div>
                      <h3>{search || roleFilter || deptFilter ? 'Không tìm thấy kết quả' : 'Chưa có tài khoản nào'}</h3>
                      <p>{search || roleFilter || deptFilter ? 'Thử thay đổi bộ lọc tìm kiếm' : 'Nhấn "Thêm tài khoản" để bắt đầu'}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((user, idx) => (
                  <tr key={user.id}>
                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                      {(currentPage - 1) * PAGE_SIZE + idx + 1}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 38, height: 38, borderRadius: '50%',
                          background: AVATAR_COLORS[user.role] || 'var(--accent-gradient)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        }}>
                          {getInitials(user.name)}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 14 }}>
                          {user.name}
                          {user.id === currentUserId && (
                            <span style={{ marginLeft: 6, fontSize: 11, color: 'var(--accent-primary)', fontWeight: 500 }}>(bạn)</span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13 }}>{user.email}</td>
                    <td style={{ fontSize: 13 }}>{user.phone || '—'}</td>
                    <td>
                      <span className={`badge ${ROLE_COLORS[user.role] || 'badge-pending'}`}>
                        {ROLE_MAP[user.role] || user.role}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user.department?.name || '—'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td>
                      <div className="actions" style={{ justifyContent: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditModal(user)}
                          title="Chỉnh sửa tài khoản"
                          id={`btn-edit-${user.id}`}
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          Sửa
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteTarget(user)}
                          disabled={user.id === currentUserId}
                          title={user.id === currentUserId ? 'Không thể xóa tài khoản đang đăng nhập' : 'Xóa tài khoản'}
                          style={user.id === currentUserId ? { opacity: 0.35, cursor: 'not-allowed' } : {}}
                          id={`btn-delete-${user.id}`}
                        >
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 20px', borderTop: '1px solid var(--border-color)',
            flexWrap: 'wrap', gap: 12,
          }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              Hiển thị {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} / {filtered.length} kết quả
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                ← Trước
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`btn btn-sm ${p === currentPage ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPage(p)}
                  style={{ minWidth: 36 }}
                >
                  {p}
                </button>
              ))}
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Sau →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20 }}>
                <span style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: editingUser ? AVATAR_COLORS[editingUser.role] : 'var(--accent-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, color: 'white',
                }}>
                  {editingUser ? getInitials(editingUser.name) : '+'}
                </span>
                {editingUser ? `Sửa: ${editingUser.name}` : 'Thêm tài khoản mới'}
              </h2>
              <button className="modal-close" onClick={closeModal} aria-label="Đóng">✕</button>
            </div>

            {formError && (
              <div style={{
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 8, padding: '10px 14px', marginBottom: 20,
                color: '#f87171', fontSize: 13, display: 'flex', gap: 8, alignItems: 'center',
              }}>
                ⚠️ {formError}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Họ tên <span className="required">*</span></label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Nguyễn Văn A"
                  id="form-name"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email <span className="required">*</span></label>
                <input
                  className="form-control"
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="email@tdmu.edu.vn"
                  id="form-email"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Số điện thoại</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="0987 654 321"
                  id="form-phone"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Mật khẩu {!editingUser && <span className="required">*</span>}
                </label>
                <input
                  className="form-control"
                  type="password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder={editingUser ? 'Để trống nếu không đổi mật khẩu' : 'Mật khẩu (tối thiểu 6 ký tự)'}
                  id="form-password"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Vai trò</label>
                <select
                  className="form-control"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                  id="form-role"
                >
                  <option value="STUDENT">📚 Sinh viên</option>
                  <option value="LECTURER">🎓 Giảng viên</option>
                  <option value="ADMIN">🛡️ Quản trị viên</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Khoa / Viện</label>
                <select
                  className="form-control"
                  value={form.departmentId}
                  onChange={e => setForm({ ...form, departmentId: e.target.value })}
                  id="form-dept"
                >
                  <option value="">— Chưa phân công —</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeModal} disabled={saving}>
                Hủy
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saving}
                id="btn-save-user"
              >
                {saving ? (
                  <>
                    <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Đang lưu...
                  </>
                ) : editingUser ? '💾 Cập nhật' : '➕ Thêm mới'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <h2 style={{ color: 'var(--danger)', fontSize: 20 }}>⚠️ Xác nhận xóa</h2>
              <button className="modal-close" onClick={() => setDeleteTarget(null)}>✕</button>
            </div>

            <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%', margin: '0 auto 16px',
                background: AVATAR_COLORS[deleteTarget.role] || 'var(--accent-gradient)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26, fontWeight: 700, color: 'white',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
              }}>
                {getInitials(deleteTarget.name)}
              </div>
              <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 17, marginBottom: 6 }}>
                {deleteTarget.name}
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                {deleteTarget.email}
              </p>
            </div>

            <div style={{
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: 10, padding: '12px 16px', marginBottom: 8
            }}>
              <p style={{ color: '#f87171', fontSize: 13, lineHeight: 1.7 }}>
                🚨 <strong>Cảnh báo:</strong> Tất cả dữ liệu liên quan đến tài khoản này (hồ sơ, đề tài, công bố, phản biện...) sẽ bị xóa vĩnh viễn và không thể khôi phục.
              </p>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Hủy bỏ
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
                id="btn-confirm-delete"
              >
                {deleting ? (
                  <>
                    <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#ef4444', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    Đang xóa...
                  </>
                ) : '🗑️ Xóa tài khoản'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
