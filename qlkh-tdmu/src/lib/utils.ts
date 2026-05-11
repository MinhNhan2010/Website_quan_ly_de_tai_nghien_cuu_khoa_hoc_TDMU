export const STATUS_MAP: Record<string, { label: string; color: string }> = {
  PROPOSED: { label: 'Đề xuất', color: '#f59e0b' },
  REVIEWING: { label: 'Đang xét duyệt', color: '#3b82f6' },
  IN_PROGRESS: { label: 'Đang thực hiện', color: '#8b5cf6' },
  COMPLETED: { label: 'Hoàn thành', color: '#10b981' },
  REJECTED: { label: 'Từ chối', color: '#ef4444' },
  PENDING: { label: 'Chờ duyệt', color: '#f59e0b' },
  APPROVED: { label: 'Đã duyệt', color: '#10b981' },
  REVISION: { label: 'Yêu cầu chỉnh sửa', color: '#f97316' },
};

export const ROLE_MAP: Record<string, string> = {
  ADMIN: 'Quản trị viên',
  LECTURER: 'Giảng viên',
  STUDENT: 'Sinh viên',
};

export const DEPT_TYPE_MAP: Record<string, string> = {
  BAN: 'Ban',
  KHOA: 'Khoa',
  VIEN: 'Viện',
  TRUONG: 'Trường',
  TRUNG_TAM: 'Trung tâm',
};

export const PUB_TYPE_MAP: Record<string, string> = {
  JOURNAL: 'Tạp chí',
  CONFERENCE: 'Hội nghị',
  BOOK: 'Sách',
  PATENT: 'Phát minh/Sáng chế',
  OTHER: 'Khác',
};

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
