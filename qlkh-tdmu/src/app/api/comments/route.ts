import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET: Fetch comments for a topic
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const topicId = req.nextUrl.searchParams.get('topicId');
  if (!topicId) {
    return NextResponse.json({ error: 'topicId is required' }, { status: 400 });
  }

  const comments = await (prisma as any).comment.findMany({
    where: { topicId, parentId: null },
    include: {
      user: { select: { id: true, name: true, role: true } },
      replies: {
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(comments);
}

// POST: Create a new comment
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { topicId, content, parentId } = await req.json();
  if (!topicId || !content?.trim()) {
    return NextResponse.json({ error: 'topicId and content are required' }, { status: 400 });
  }

  const comment = await (prisma as any).comment.create({
    data: {
      topicId,
      userId: (session.user as any).id,
      content: content.trim(),
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });

  return NextResponse.json(comment, { status: 201 });
}
