import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const field = searchParams.get('field') || '';

    // Lọc theo từ khóa (title/description) và field, chỉ lấy đề tài đã hoàn thành/đang thực hiện
    const whereClause: any = {
      status: { in: ['COMPLETED', 'IN_PROGRESS'] },
      OR: query ? [
        { title: { contains: query } },
        { description: { contains: query } }
      ] : undefined
    };

    if (field) {
      whereClause.field = field;
    }

    const topics = await prisma.researchTopic.findMany({
      where: whereClause,
      select: {
        id: true,
        title: true,
        field: true,
        status: true,
        owner: { select: { name: true } },
        department: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    return NextResponse.json(topics);
  } catch (error) {
    console.error('Error fetching approved topics:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
