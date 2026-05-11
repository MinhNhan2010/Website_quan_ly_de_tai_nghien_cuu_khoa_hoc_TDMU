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
    const currentUserId = (session.user as any).id;

    // Chỉ tìm giảng viên (chức năng chat chủ yếu để SV hỏi GV)
    // Nếu query rỗng, trả về vài giảng viên ngẫu nhiên (hoặc đang online nếu có thể)
    const users = await prisma.user.findMany({
      where: {
        id: { not: currentUserId },
        role: 'LECTURER', // Giới hạn chỉ tìm giảng viên
        OR: [
          { name: { contains: query } },
          { email: { contains: query } }
        ]
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: { select: { name: true } }
      },
      take: 10
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error searching users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
