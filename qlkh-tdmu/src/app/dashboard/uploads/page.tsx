'use client';

import { useEffect, useState, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { STATUS_MAP, formatDateTime } from '@/lib/utils';

interface FileUpload {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  description: string | null;
  status: string;
  feedback: string | null;
  createdAt: string;
  updatedAt: string;
  uploader: { id: string; name: string; email: string; role: string };
  reviewer: { id: string; name: string } | null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

const fileTypeIcons: Record<string, { emoji: string; color: string; bg: string }> = {
  DOCX: { emoji: '📄', color: '#4285f4', bg: 'rgba(66, 133, 244, 0.12)' },
  PPTX: { emoji: '📊', color: '#ff6d01', bg: 'rgba(255, 109, 1, 0.12)' },
};

export default function UploadsPage() {
  const { data: session } = useSession();
  const [files, setFiles] = useState<FileUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileUpload | null>(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadDesc, setUploadDesc] = useState('');
  const [reviewForm, setReviewForm] = useState({ status: 'APPROVED', feedback: '' });
  const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userRole = (session?.user as any)?.role || 'STUDENT';

  const showToast = (message: string, type: string = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchFiles = async () => {
    try {
      const params = filterStatus !== 'ALL' ? `?status=${filterStatus}` : '';
      const res = await fetch(`/api/uploads${params}`);
      const data = await res.json();
      setFiles(Array.isArray(data) ? data : []);
    } catch {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [filterStatus]);

  // Upload file
  const handleUpload = async () => {
    if (!uploadFile) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('description', uploadDesc);

      const res = await fetch('/api/uploads', { method: 'POST', body: formData });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'Lỗi khi upload', 'error');
        return;
      }

      showToast('Upload file thành công!');
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadDesc('');
      fetchFiles();
    } catch {
      showToast('Lỗi khi upload file', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Review file
  const handleReview = async () => {
    if (!selectedFile) return;

    try {
      const res = await fetch(`/api/uploads/${selectedFile.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewForm),
      });

      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Lỗi', 'error');
        return;
      }

      showToast(reviewForm.status === 'APPROVED' ? 'Đã phê duyệt file!' : 'Đã từ chối file!');
      setShowReviewModal(false);
      setSelectedFile(null);
      setReviewForm({ status: 'APPROVED', feedback: '' });
      fetchFiles();
    } catch {
      showToast('Lỗi khi xét duyệt', 'error');
    }
  };

  // Delete file
  const handleDelete = async (fileId: string) => {
    if (!confirm('Bạn có chắc muốn xóa file này?')) return;

    try {
      const res = await fetch(`/api/uploads/${fileId}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || 'Lỗi khi xóa', 'error');
        return;
      }
      showToast('Đã xóa file!');
      fetchFiles();
    } catch {
      showToast('Lỗi khi xóa file', 'error');
    }
  };

  // Download file
  const handleDownload = (fileId: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = `/api/uploads/${fileId}/download`;
    link.download = fileName;
    link.click();
  };

  // Drag & drop
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      const ext = droppedFile.name.split('.').pop()?.toLowerCase();
      if (ext === 'docx' || ext === 'pptx') {
        setUploadFile(droppedFile);
      } else {
        showToast('Chỉ chấp nhận file .docx và .pptx', 'error');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setUploadFile(file);
  };

  // Filtered files
  const filteredFiles = files.filter(f => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      f.fileName.toLowerCase().includes(q) ||
      f.uploader.name.toLowerCase().includes(q) ||
      f.description?.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>⏳ Đang tải...</div>;
  }

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>📁 Tài liệu Upload</h1>
          <p>{userRole === 'STUDENT' ? 'Upload và quản lý tài liệu Word, PowerPoint' : 'Xem và phê duyệt tài liệu từ sinh viên'}</p>
        </div>
        {userRole === 'STUDENT' && (
          <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
            ⬆️ Upload file mới
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon blue">📁</div>
          <div className="stat-info">
            <h3>{files.length}</h3>
            <p>Tổng số file</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon amber">⏳</div>
          <div className="stat-info">
            <h3>{files.filter(f => f.status === 'PENDING').length}</h3>
            <p>Chờ duyệt</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon green">✅</div>
          <div className="stat-info">
            <h3>{files.filter(f => f.status === 'APPROVED').length}</h3>
            <p>Đã duyệt</p>
          </div>
        </div>
        <div className="stat-card" style={{ cursor: 'default' }}>
          <div className="stat-icon rose">❌</div>
          <div className="stat-info">
            <h3>{files.filter(f => f.status === 'REJECTED').length}</h3>
            <p>Từ chối</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Tìm kiếm theo tên file, người upload..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <select
          className="filter-select"
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Từ chối</option>
        </select>
      </div>

      {/* File Table */}
      {filteredFiles.length === 0 ? (
        <div className="glass-card empty-state" style={{ cursor: 'default' }}>
          <div style={{ fontSize: 48 }}>📂</div>
          <h3>Chưa có tài liệu nào</h3>
          <p>{userRole === 'STUDENT' ? 'Hãy upload file Word hoặc PowerPoint đầu tiên' : 'Chưa có sinh viên nào upload tài liệu'}</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, cursor: 'default' }}>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Loại</th>
                  <th>Kích thước</th>
                  {userRole !== 'STUDENT' && <th>Người upload</th>}
                  <th>Mô tả</th>
                  <th>Trạng thái</th>
                  <th>Nhận xét</th>
                  <th>Ngày upload</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map(file => {
                  const typeInfo = fileTypeIcons[file.fileType] || fileTypeIcons.DOCX;
                  return (
                    <tr key={file.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: 8,
                            background: typeInfo.bg,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 18, flexShrink: 0,
                          }}>
                            {typeInfo.emoji}
                          </div>
                          <span style={{
                            fontWeight: 500, color: 'var(--text-primary)',
                            maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>
                            {file.fileName}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span style={{
                          padding: '3px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                          background: typeInfo.bg, color: typeInfo.color,
                        }}>
                          {file.fileType}
                        </span>
                      </td>
                      <td>{formatFileSize(file.fileSize)}</td>
                      {userRole !== 'STUDENT' && (
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                              width: 28, height: 28, borderRadius: 8,
                              background: 'linear-gradient(135deg, #0ea5e9, #14b8a6)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0,
                            }}>
                              {file.uploader.name.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ fontSize: 13 }}>{file.uploader.name}</span>
                          </div>
                        </td>
                      )}
                      <td>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                          {file.description || '—'}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${file.status.toLowerCase()}`}>
                          {STATUS_MAP[file.status]?.label || file.status}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                          {file.feedback || '—'}
                        </span>
                      </td>
                      <td style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{formatDateTime(file.createdAt)}</td>
                      <td>
                        <div className="actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDownload(file.id, file.fileName)}
                            title="Tải về"
                          >
                            ⬇️
                          </button>
                          {(userRole === 'ADMIN' || userRole === 'LECTURER') && file.status === 'PENDING' && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setSelectedFile(file);
                                setReviewForm({ status: 'APPROVED', feedback: '' });
                                setShowReviewModal(true);
                              }}
                            >
                              ✅ Duyệt
                            </button>
                          )}
                          {((userRole === 'STUDENT' && file.status === 'PENDING') || userRole === 'ADMIN') && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(file.id)}
                              title="Xóa"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => { setShowUploadModal(false); setUploadFile(null); setUploadDesc(''); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⬆️ Upload tài liệu</h2>
              <button className="modal-close" onClick={() => { setShowUploadModal(false); setUploadFile(null); setUploadDesc(''); }}>✕</button>
            </div>

            {/* Drop Zone */}
            <div
              className={`upload-dropzone ${dragOver ? 'drag-over' : ''} ${uploadFile ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".docx,.pptx"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              {uploadFile ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: fileTypeIcons[uploadFile.name.endsWith('.pptx') ? 'PPTX' : 'DOCX'].bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                  }}>
                    {fileTypeIcons[uploadFile.name.endsWith('.pptx') ? 'PPTX' : 'DOCX'].emoji}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{uploadFile.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{formatFileSize(uploadFile.size)}</div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ marginLeft: 'auto' }}
                    onClick={e => { e.stopPropagation(); setUploadFile(null); }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.6 }}>📤</div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                    Kéo thả file vào đây
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                    hoặc nhấn để chọn file
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 12, justifyContent: 'center' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(66, 133, 244, 0.12)', color: '#4285f4', fontWeight: 600 }}>
                      .DOCX
                    </span>
                    <span style={{ padding: '3px 10px', borderRadius: 6, background: 'rgba(255, 109, 1, 0.12)', color: '#ff6d01', fontWeight: 600 }}>
                      .PPTX
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                    Kích thước tối đa: 10MB
                  </div>
                </>
              )}
            </div>

            <div className="form-group" style={{ marginTop: 16 }}>
              <label className="form-label">Mô tả (không bắt buộc)</label>
              <textarea
                className="form-control"
                value={uploadDesc}
                onChange={e => setUploadDesc(e.target.value)}
                placeholder="Nhập mô tả cho tài liệu..."
                rows={3}
                style={{ minHeight: 80 }}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowUploadModal(false); setUploadFile(null); setUploadDesc(''); }}>
                Hủy
              </button>
              <button
                className="btn btn-primary"
                onClick={handleUpload}
                disabled={!uploadFile || uploading}
                style={{ opacity: !uploadFile || uploading ? 0.5 : 1 }}
              >
                {uploading ? '⏳ Đang upload...' : '⬆️ Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && selectedFile && (
        <div className="modal-overlay" onClick={() => { setShowReviewModal(false); setSelectedFile(null); }}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✅ Phê duyệt tài liệu</h2>
              <button className="modal-close" onClick={() => { setShowReviewModal(false); setSelectedFile(null); }}>✕</button>
            </div>

            {/* File info */}
            <div style={{
              padding: 16, background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)',
              marginBottom: 20, border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: fileTypeIcons[selectedFile.fileType]?.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                }}>
                  {fileTypeIcons[selectedFile.fileType]?.emoji}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>{selectedFile.fileName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {formatFileSize(selectedFile.fileSize)} • Upload bởi: {selectedFile.uploader.name}
                  </div>
                </div>
              </div>
              {selectedFile.description && (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.5 }}>
                  📝 {selectedFile.description}
                </div>
              )}
              <button
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => handleDownload(selectedFile.id, selectedFile.fileName)}
              >
                ⬇️ Tải về để xem
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Quyết định</label>
              <select
                className="form-control"
                value={reviewForm.status}
                onChange={e => setReviewForm({ ...reviewForm, status: e.target.value })}
              >
                <option value="APPROVED">✅ Phê duyệt</option>
                <option value="REJECTED">❌ Từ chối</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Nhận xét / Phản hồi</label>
              <textarea
                className="form-control"
                value={reviewForm.feedback}
                onChange={e => setReviewForm({ ...reviewForm, feedback: e.target.value })}
                placeholder="Nhập nhận xét cho sinh viên..."
                rows={3}
                style={{ minHeight: 80 }}
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => { setShowReviewModal(false); setSelectedFile(null); }}>
                Hủy
              </button>
              <button
                className={`btn ${reviewForm.status === 'APPROVED' ? 'btn-success' : 'btn-danger'}`}
                onClick={handleReview}
              >
                {reviewForm.status === 'APPROVED' ? '✅ Phê duyệt' : '❌ Từ chối'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
