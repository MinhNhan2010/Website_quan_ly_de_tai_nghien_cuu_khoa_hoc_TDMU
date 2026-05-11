import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { hash } from 'bcryptjs';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (userRole !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, email: true, name: true, phone: true, role: true, createdAt: true,
      department: { select: { id: true, name: true } },
      departmentId: true,
    },
  });

  return NextResponse.json(users);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRole = (session.user as any).role;
    if (userRole !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json();

    // Validate
    if (!body.email || !body.name || !body.password) {
      return NextResponse.json({ error: 'Email, họ tên và mật khẩu là bắt buộc' }, { status: 400 });
    }

    // Check email unique
    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return NextResponse.json({ error: 'Email đã tồn tại trong hệ thống' }, { status: 400 });
    }

    const hashedPassword = await hash(body.password, 10);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        password: hashedPassword,
        phone: body.phone || null,
        role: body.role || 'STUDENT',
        departmentId: body.departmentId || null,
      },
      select: {
        id: true, email: true, name: true, phone: true, role: true, createdAt: true,
        department: { select: { id: true, name: true } },
        departmentId: true,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: 'Có lỗi xảy ra khi tạo tài khoản' }, { status: 500 });
  }
}
