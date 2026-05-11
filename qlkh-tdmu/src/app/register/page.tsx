'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    mssv: '', ho: '', ten: '', phai: 'M', maLop: '',
    dienThoai: '', email: '', departmentId: '', programId: '', diaChi: '',
  });

  useEffect(() => {
    fetch('/api/departments/public')
      .then(r => r.json())
      .then(data => {
        setDepartments(data);
        if (data.length > 0) {
          setForm(f => ({ ...f, departmentId: data[0].id }));
          setPrograms(data[0].programs || []);
        }
      });
  }, []);

  const handleDeptChange = (deptId: string) => {
    setForm({ ...form, departmentId: deptId, programId: '' });
    const dept = departments.find(d => d.id === deptId);
    setPrograms(dept?.programs || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setSuccess(true);
    } else {
      setError(data.message || 'Có lỗi xảy ra');
    }
  };

  if (success) {
    return (
      <div className="register-page">
        <style jsx>{`${registerStyles}`}</style>
        <div className="register-bg"></div>
        <div className="register-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>✅</div>
          <h2 style={{ marginBottom: 12 }}>Đăng ký thành công!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.7 }}>
            Sinh viên vui lòng theo dõi các thông tin liên quan đến quá trình xét duyệt qua email.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => { setSuccess(false); setForm({ mssv: '', ho: '', ten: '', phai: 'M', maLop: '', dienThoai: '', email: '', departmentId: departments[0]?.id || '', programId: '', diaChi: '' }); }}>
              📝 Đăng ký mới
            </button>
            <Link href="/" className="btn btn-secondary">← Trang chủ</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page">
      <style jsx>{`${registerStyles}`}</style>
      <div className="register-bg"></div>
      <div className="register-card">
        <div className="register-header">
          <Link href="/" style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'white' }}>Q</div>
              <span style={{ fontSize: 18, fontWeight: 700 }}>QLKH TDMU</span>
            </div>
          </Link>
          <h1>📝 Đăng ký NCKH Sinh viên</h1>
          <p>Đăng ký thành viên tham gia nghiên cứu khoa học</p>
        </div>

        {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '12px 16px', color: '#f87171', fontSize: 13, marginBottom: 20 }}>⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">MSSV <span className="required">*</span></label>
              <input className="form-control" maxLength={20} placeholder="Mã số sinh viên" value={form.mssv} onChange={e => setForm({ ...form, mssv: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Họ và tên đệm <span className="required">*</span></label>
              <input className="form-control" maxLength={100} placeholder="Nhập họ, tên đệm" value={form.ho} onChange={e => setForm({ ...form, ho: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Tên <span className="required">*</span></label>
              <input className="form-control" maxLength={100} placeholder="Nhập tên" value={form.ten} onChange={e => setForm({ ...form, ten: e.target.value })} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Giới tính</label>
              <select className="form-control" value={form.phai} onChange={e => setForm({ ...form, phai: e.target.value })}>
                <option value="M">Nam</option>
                <option value="F">Nữ</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mã lớp <span className="required">*</span></label>
              <input className="form-control" maxLength={12} placeholder="Nhập mã lớp" value={form.maLop} onChange={e => setForm({ ...form, maLop: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại <span className="required">*</span></label>
              <input className="form-control" maxLength={12} placeholder="Nhập SĐT" value={form.dienThoai} onChange={e => setForm({ ...form, dienThoai: e.target.value })} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email <span className="required">(@student.tdmu.edu.vn) *</span></label>
            <input className="form-control" type="email" maxLength={200} placeholder="email@student.tdmu.edu.vn" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Khoa/Viện <span className="required">*</span></label>
              <select className="form-control" value={form.departmentId} onChange={e => handleDeptChange(e.target.value)} required>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Chương trình đào tạo <span className="required">*</span></label>
              <select className="form-control" value={form.programId} onChange={e => setForm({ ...form, programId: e.target.value })} required>
                <option value="">-- Chọn --</option>
                {programs.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Địa chỉ liên hệ</label>
            <input className="form-control" maxLength={100} placeholder="Nhập địa chỉ" value={form.diaChi} onChange={e => setForm({ ...form, diaChi: e.target.value })} />
          </div>

          <div style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 8, padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
            <strong>Lưu ý:</strong> Sinh viên vui lòng cung cấp chính xác <strong>Tài khoản email</strong> và <strong>Mã số sinh viên</strong>.
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? '⏳ Đang xử lý...' : '📝 Đăng ký'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link href="/" style={{ color: 'var(--text-muted)', fontSize: 14, textDecoration: 'none' }}>← Quay về trang chủ</Link>
        </div>
      </div>
    </div>
  );
}

const registerStyles = `
  .register-page {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40px 20px;
    position: relative;
  }
  .register-bg {
    position: fixed;
    inset: 0;
    background: radial-gradient(ellipse at 30% 20%, rgba(99, 102, 241, 0.12) 0%, transparent 50%),
                radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.08) 0%, transparent 50%);
  }
  .register-card {
    position: relative;
    z-index: 10;
    width: 100%;
    max-width: 700px;
    background: var(--bg-card);
    backdrop-filter: blur(30px);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-xl);
    padding: 40px;
    animation: slideUp 0.5s;
  }
  .register-header {
    text-align: center;
    margin-bottom: 30px;
  }
  .register-header h1 {
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 6px;
  }
  .register-header p {
    color: var(--text-muted);
    font-size: 14px;
  }
`;
