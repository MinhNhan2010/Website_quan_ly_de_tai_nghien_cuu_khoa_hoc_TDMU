import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { unlink } from 'fs/promises';
import path from 'path';

// PUT: Update file status (approve/reject) — ADMIN/LECTURER only
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = session.user as any;
  if (!['ADMIN', 'LECTURER'].includes(user.role)) {
    return NextResponse.json({ error: 'Không có quyền thực hiện thao tác này' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status, feedback } = body;

  if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
    return NextResponse.json({ error: 'Trạng thái không hợp lệ' }, { status: 400 });
  }

  const fileUpload = await prisma.fileUpload.findUnique({ where: { id } });
  if (!fileUpload) {
    return NextResponse.json({ error: 'File không tồn tại' }, { status: 404 });
  }

  const updated = await prisma.fileUpload.update({
    where: { id },
    data: {
      status,
      feedback: feedback || null,
      reviewerId: user.id,
    },
    include: {
      uploader: { select: { id: true, name: true, email: true, role: true } },
      reviewer: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(updated);
}

// DELETE: Delete a file
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = session.user as any;
  const { id } = await params;

  const fileUpload = await prisma.fileUpload.findUnique({ where: { id } });
  if (!fileUpload) {
    return NextResponse.json({ error: 'File không tồn tại' }, { status: 404 });
  }

  // Students can only delete their own PENDING files
  if (user.role === 'STUDENT') {
    if (fileUpload.uploaderId !== user.id) {
      return NextResponse.json({ error: 'Không có quyền xóa file này' }, { status: 403 });
    }
    if (fileUpload.status !== 'PENDING') {
      return NextResponse.json({ error: 'Chỉ có thể xóa file đang chờ duyệt' }, { status: 403 });
    }
  }

  // Delete file from disk
  try {
    const filePath = path.join(process.cwd(), 'public', fileUpload.filePath);
    await unlink(filePath);
  } catch {
    // File may not exist on disk, continue with DB deletion
  }

  await prisma.fileUpload.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
