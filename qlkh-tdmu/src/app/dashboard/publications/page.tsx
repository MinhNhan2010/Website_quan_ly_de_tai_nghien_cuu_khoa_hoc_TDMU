'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { PUB_TYPE_MAP } from '@/lib/utils';

const SCOPE_MAP: Record<string, string> = {
  INTERNATIONAL: 'Quốc tế',
  DOMESTIC: 'Trong nước',
};

export default function PublicationsPage() {
  const { data: session } = useSession();
  const [publications, setPublications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '', type: 'JOURNAL', scope: 'INTERNATIONAL', journal: '', year: '2026', authors: '', doi: '', description: '',
  });

  useEffect(() => {
    fetch('/api/publications')
      .then(r => r.json())
      .then(data => { setPublications(data); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    await fetch('/api/publications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, year: parseInt(form.year) }),
    });
    setShowModal(false);
    setForm({ title: '', type: 'JOURNAL', scope: 'INTERNATIONAL', journal: '', year: '2026', authors: '', doi: '', description: '' });
    const res = await fetch('/api/publications');
    setPublications(await res.json());
  };

  // === EXPORT FUNCTIONS ===
  const exportToExcel = async () => {
    const XLSX = (await import('xlsx')).default;
    const data = publications.map((p, i) => ({
      'STT': i + 1,
      'Tên công trình': p.title,
      'Loại': PUB_TYPE_MAP[p.type] || p.type,
      'Phạm vi': SCOPE_MAP[p.scope] || p.scope,
      'Tạp chí/Hội nghị': p.journal || '',
      'Năm': p.year,
      'Tác giả': p.authors || '',
      'DOI': p.doi || '',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [
      { wch: 5 }, { wch: 50 }, { wch: 15 }, { wch: 12 }, { wch: 30 }, { wch: 8 }, { wch: 30 }, { wch: 25 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Công trình KHCN');
    XLSX.writeFile(wb, `Cong_trinh_KHCN_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const exportToPDF = async () => {
    const { default: jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF({ orientation: 'landscape' });

    doc.setFontSize(16);
    doc.text('DANH SACH CONG TRINH KHOA HOC & CONG NGHE', doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Ngay xuat: ${new Date().toLocaleDateString('vi-VN')}`, doc.internal.pageSize.getWidth() / 2, 22, { align: 'center' });

    const rows = publications.map((p, i) => [
      i + 1,
      p.title,
      PUB_TYPE_MAP[p.type] || p.type,
      SCOPE_MAP[p.scope] || p.scope,
      p.journal || '',
      p.year,
      p.authors || '',
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['STT', 'Ten cong trinh', 'Loai', 'Pham vi', 'Tap chi/Hoi nghi', 'Nam', 'Tac gia']],
      body: rows,
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [139, 92, 246], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 80 },
        5: { cellWidth: 15, halign: 'center' },
      },
    });

    doc.save(`Cong_trinh_KHCN_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Công trình KH&CN</h1>
          <p>Kê khai bài báo, sách, phát minh và hoạt động khoa học</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={exportToExcel} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            📥 Xuất Excel
          </button>
          <button className="btn btn-secondary" onClick={exportToPDF} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            📄 Xuất PDF
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ Thêm công trình</button>
        </div>
      </div>

      {publications.length === 0 ? (
        <div className="glass-card empty-state" style={{ cursor: 'default' }}>
          <h3>Chưa có công trình nào</h3>
          <p>Thêm công trình KH&CN đầu tiên của bạn</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, cursor: 'default' }}>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Tên công trình</th>
                  <th>Loại</th>
                  <th>Phạm vi</th>
                  <th>Tạp chí/Hội nghị</th>
                  <th>Năm</th>
                  <th>Tác giả</th>
                </tr>
              </thead>
              <tbody>
                {publications.map((pub, idx) => (
                  <tr key={pub.id}>
                    <td>{idx + 1}</td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500, maxWidth: 300 }}>{pub.title}</td>
                    <td><span className="badge badge-reviewing">{PUB_TYPE_MAP[pub.type] || pub.type}</span></td>
                    <td>{pub.scope === 'INTERNATIONAL' ? '🌍 Quốc tế' : '🇻🇳 Trong nước'}</td>
                    <td>{pub.journal || '—'}</td>
                    <td>{pub.year}</td>
                    <td style={{ fontSize: 12 }}>{pub.authors || '—'}</td>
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
              <h2>➕ Thêm công trình KH&CN</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Tên công trình <span className="required">*</span></label>
              <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Tên bài báo/sách/phát minh" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Loại</label>
                <select className="form-control" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="JOURNAL">Tạp chí</option>
                  <option value="CONFERENCE">Hội nghị</option>
                  <option value="BOOK">Sách</option>
                  <option value="PATENT">Phát minh/Sáng chế</option>
                  <option value="OTHER">Khác</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phạm vi</label>
                <select className="form-control" value={form.scope} onChange={e => setForm({ ...form, scope: e.target.value })}>
                  <option value="INTERNATIONAL">Quốc tế</option>
                  <option value="DOMESTIC">Trong nước</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Năm</label>
                <input className="form-control" type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tạp chí / Hội nghị</label>
                <input className="form-control" value={form.journal} onChange={e => setForm({ ...form, journal: e.target.value })} placeholder="VD: IEEE Transactions..." />
              </div>
              <div className="form-group">
                <label className="form-label">DOI</label>
                <input className="form-control" value={form.doi} onChange={e => setForm({ ...form, doi: e.target.value })} placeholder="10.1109/..." />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Tác giả</label>
              <input className="form-control" value={form.authors} onChange={e => setForm({ ...form, authors: e.target.value })} placeholder="VD: Nguyen V.A, Tran T.B" />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
              <button className="btn btn-primary" onClick={handleSubmit}>💾 Lưu công trình</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
