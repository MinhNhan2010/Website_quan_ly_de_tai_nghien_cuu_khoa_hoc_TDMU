'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    degree: '', specialization: '', researchAreas: '',
  });

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(data => {
        setProfile(data);
        if (data) {
          setForm({ degree: data.degree || '', specialization: data.specialization || '', researchAreas: data.researchAreas || '' });
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    const res = await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setProfile(data);
    setEditing(false);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Lý lịch Khoa học</h1>
          <p>Quản lý hồ sơ khoa học cá nhân</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing(!editing)}>
          {editing ? '❌ Hủy' : '✏️ Chỉnh sửa'}
        </button>
      </div>

      <div className="glass-card" style={{ cursor: 'default' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>👤 Thông tin cá nhân</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Họ và tên</span>
                <div style={{ fontWeight: 500 }}>{session?.user?.name}</div>
              </div>
              <div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email</span>
                <div style={{ fontWeight: 500 }}>{session?.user?.email}</div>
              </div>
              <div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Khoa/Viện</span>
                <div style={{ fontWeight: 500 }}>{(session?.user as any)?.departmentName || '—'}</div>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>📚 Học vị & Chuyên môn</h3>
            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Học vị</label>
                  <select className="form-control" value={form.degree} onChange={e => setForm({ ...form, degree: e.target.value })}>
                    <option value="">-- Chọn --</option>
                    <option value="CN">Cử nhân</option>
                    <option value="ThS">Thạc sĩ</option>
                    <option value="TS">Tiến sĩ</option>
                    <option value="PGS">Phó Giáo sư</option>
                    <option value="GS">Giáo sư</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Chuyên ngành</label>
                  <input className="form-control" value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} placeholder="VD: Khoa học máy tính, AI" />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Lĩnh vực nghiên cứu</label>
                  <textarea className="form-control" value={form.researchAreas} onChange={e => setForm({ ...form, researchAreas: e.target.value })} placeholder="VD: Machine Learning, Deep Learning..." />
                </div>
                <button className="btn btn-primary" onClick={handleSave}>💾 Lưu thay đổi</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Học vị</span>
                  <div style={{ fontWeight: 500 }}>{profile?.degree || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Chuyên ngành</span>
                  <div style={{ fontWeight: 500 }}>{profile?.specialization || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lĩnh vực nghiên cứu</span>
                  <div style={{ fontWeight: 500 }}>{profile?.researchAreas || '—'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
