import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  const where = userRole === 'ADMIN' ? {} : { userId };

  const publications = await prisma.publication.findMany({
    where,
    orderBy: { year: 'desc' },
    include: { user: { select: { name: true } } },
  });

  return NextResponse.json(publications);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (!['ADMIN', 'LECTURER'].includes(userRole)) {
    return NextResponse.json({ error: 'Chỉ Giảng viên và Admin mới được kê khai công trình' }, { status: 403 });
  }

  const body = await req.json();
  const userId = (session.user as any).id;

  // Validate input
  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: 'Tiêu đề công trình là bắt buộc' }, { status: 400 });
  }
  const validTypes = ['JOURNAL', 'CONFERENCE', 'BOOK', 'PATENT', 'OTHER'];
  if (body.type && !validTypes.includes(body.type)) {
    return NextResponse.json({ error: 'Loại công trình không hợp lệ' }, { status: 400 });
  }

  const publication = await prisma.publication.create({
    data: {
      userId,
      title: body.title,
      type: body.type || 'JOURNAL',
      scope: body.scope || 'DOMESTIC',
      journal: body.journal || null,
      year: body.year || new Date().getFullYear(),
      authors: body.authors || null,
      doi: body.doi || null,
      description: body.description || null,
    },
  });

  return NextResponse.json(publication, { status: 201 });
}
