import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const search = searchParams.get('search');
  const year = searchParams.get('year');
  const departmentId = searchParams.get('departmentId');
  const advisorId = searchParams.get('advisorId');
  const field = searchParams.get('field');

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  let where: any = {};
  if (userRole === 'LECTURER') {
    where.OR = [{ ownerId: userId }, { advisorId: userId }, { members: { some: { userId } } }];
  } else if (userRole === 'STUDENT') {
    where.members = { some: { userId } };
  }
  if (status) where.status = status;
  if (search) where.title = { contains: search };
  if (year) where.year = parseInt(year);
  if (departmentId) where.departmentId = departmentId;
  if (advisorId) where.advisorId = advisorId;
  if (field) where.field = { contains: field };

  const topics = await prisma.researchTopic.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      advisor: { select: { id: true, name: true, email: true } },
      department: { select: { id: true, name: true } },
      members: { include: { user: { select: { id: true, name: true, email: true } } } },
      _count: { select: { reviews: true, members: true } },
    },
  });

  return NextResponse.json(topics);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (!['ADMIN', 'LECTURER'].includes(userRole)) {
    return NextResponse.json({ error: 'Chỉ Giảng viên và Admin mới được tạo đề tài' }, { status: 403 });
  }

  const body = await req.json();
  const userId = (session.user as any).id;

  // Validate input
  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: 'Tiêu đề đề tài là bắt buộc' }, { status: 400 });
  }
  if (body.budget && (isNaN(parseFloat(body.budget)) || parseFloat(body.budget) < 0)) {
    return NextResponse.json({ error: 'Kinh phí không hợp lệ' }, { status: 400 });
  }

  const topic = await prisma.researchTopic.create({
    data: {
      title: body.title,
      description: body.description || null,
      field: body.field || null,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      budget: body.budget ? parseFloat(body.budget) : null,
      year: body.year ? parseInt(body.year) : new Date().getFullYear(),
      ownerId: userId,
      advisorId: body.advisorId || null,
      departmentId: body.departmentId || null,
      status: 'PROPOSED',
    },
    include: {
      owner: { select: { name: true } },
      department: { select: { name: true } },
    },
  });

  return NextResponse.json(topic, { status: 201 });
}
