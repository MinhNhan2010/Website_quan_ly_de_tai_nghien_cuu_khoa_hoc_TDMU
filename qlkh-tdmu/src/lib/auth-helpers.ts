import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'LECTURER' | 'STUDENT';
  departmentId?: string;
  departmentName?: string;
};

/**
 * Kiểm tra xác thực — trả về user nếu đã đăng nhập, hoặc null.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user as AuthUser;
}

/**
 * Yêu cầu xác thực — trả về user hoặc Response 401.
 */
export async function requireAuth(): Promise<AuthUser | NextResponse> {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Chưa đăng nhập' }, { status: 401 });
  }
  return user;
}

/**
 * Yêu cầu vai trò cụ thể — trả về user hoặc Response 401/403.
 * @param allowedRoles - Danh sách vai trò được phép
 */
export async function requireRole(
  allowedRoles: Array<'ADMIN' | 'LECTURER' | 'STUDENT'>
): Promise<AuthUser | NextResponse> {
  const result = await requireAuth();
  if (result instanceof NextResponse) return result;

  if (!allowedRoles.includes(result.role)) {
    return NextResponse.json(
      { error: 'Không có quyền thực hiện thao tác này' },
      { status: 403 }
    );
  }
  return result;
}

/**
 * Helper kiểm tra kết quả auth có phải response lỗi không.
 */
export function isAuthError(result: AuthUser | NextResponse): result is NextResponse {
  return result instanceof NextResponse;
}
