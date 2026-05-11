import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Increment view count
  await prisma.researchTopic.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  }).catch(() => {});

  const topic = await prisma.researchTopic.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, role: true, email: true } },
      advisor: { select: { id: true, name: true, role: true } },
      department: { select: { id: true, name: true } },
      members: {
        include: { user: { select: { id: true, name: true, role: true } } },
      },
      reviews: {
        include: { reviewer: { select: { name: true } } },
        orderBy: { reviewedAt: 'desc' },
      },
      comments: {
        where: { parentId: null },
        include: {
          user: { select: { id: true, name: true, role: true } },
          replies: {
            include: { user: { select: { id: true, name: true, role: true } } },
            orderBy: { createdAt: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  return NextResponse.json(topic);
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;
  const { id } = await params;

  // Kiểm tra đề tài tồn tại
  const existingTopic = await prisma.researchTopic.findUnique({ where: { id } });
  if (!existingTopic) {
    return NextResponse.json({ error: 'Không tìm thấy đề tài' }, { status: 404 });
  }

  // Kiểm tra quyền: chỉ chủ đề tài hoặc Admin mới được sửa
  if (existingTopic.ownerId !== userId && userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Không có quyền chỉnh sửa đề tài này' }, { status: 403 });
  }

  const body = await req.json();

  // Chỉ Admin mới được thay đổi trạng thái đề tài trực tiếp
  const statusUpdate = (userRole === 'ADMIN' && body.status) ? body.status : undefined;

  const topic = await prisma.researchTopic.update({
    where: { id },
    data: {
      title: body.title,
      description: body.description || null,
      field: body.field || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      budget: body.budget ? parseFloat(body.budget) : null,
      year: body.year ? parseInt(body.year) : undefined,
      status: statusUpdate,
      advisorId: userRole === 'ADMIN' ? (body.advisorId || undefined) : undefined,
      departmentId: body.departmentId || undefined,
    },
  });

  return NextResponse.json(topic);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;
  await prisma.researchTopic.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
