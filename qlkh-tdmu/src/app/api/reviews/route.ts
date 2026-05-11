import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const reviews = await prisma.review.findMany({
    orderBy: { reviewedAt: 'desc' },
    include: {
      topic: { select: { title: true, status: true } },
      reviewer: { select: { name: true } },
    },
  });

  return NextResponse.json(reviews);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Chỉ Admin mới có quyền xét duyệt đề tài' }, { status: 403 });
  }

  const body = await req.json();
  const userId = (session.user as any).id;

  const review = await prisma.review.create({
    data: {
      topicId: body.topicId,
      reviewerId: userId,
      score: body.score || null,
      comment: body.comment || null,
      decision: body.decision || 'PENDING',
    },
  });

  return NextResponse.json(review, { status: 201 });
}
