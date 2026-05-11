import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  let where: any = {};

  if (userRole === 'STUDENT') {
    // Sinh viên chỉ thấy đề tài mình đăng ký
    where.ownerId = userId;
  }
  // ADMIN thấy tất cả

  if (status) where.status = status;

  const topics = await prisma.researchTopic.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      advisor: { select: { id: true, name: true, email: true } },
      department: { select: { id: true, name: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, role: true } } },
      },
    },
  });

  return NextResponse.json(topics);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (userRole !== 'STUDENT') {
    return NextResponse.json({ error: 'Chỉ sinh viên mới có thể đăng ký đề tài' }, { status: 403 });
  }

  const body = await req.json();
  const userId = (session.user as any).id;

  if (!body.title) {
    return NextResponse.json({ error: 'Tên đề tài là bắt buộc' }, { status: 400 });
  }

  // Tạo đề tài mới với status PROPOSED
  const topic = await prisma.researchTopic.create({
    data: {
      title: body.title,
      description: body.description || null,
      field: body.field || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      year: body.year ? parseInt(body.year) : new Date().getFullYear(),
      ownerId: userId,
      departmentId: body.departmentId || null,
      status: 'PROPOSED',
    },
  });

  // Thêm sinh viên vào TopicMember với role LEADER
  await prisma.topicMember.create({
    data: {
      topicId: topic.id,
      userId: userId,
      role: 'LEADER',
    },
  });

  // Tạo thông báo cho tất cả admin
  const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
  const studentName = (session.user as any).name;
  await prisma.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.id,
      title: 'Đề tài mới cần xét duyệt',
      message: `Sinh viên ${studentName} đã đăng ký đề tài: "${topic.title}"`,
      type: 'INFO',
    })),
  });

  return NextResponse.json(topic, { status: 201 });
}
