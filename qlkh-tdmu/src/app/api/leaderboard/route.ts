import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Top topics by view count
    const topViewed = await prisma.researchTopic.findMany({
      where: { status: { in: ['COMPLETED', 'IN_PROGRESS'] } },
      orderBy: { viewCount: 'desc' },
      take: 10,
      include: {
        owner: { select: { name: true } },
        department: { select: { name: true } },
        advisor: { select: { name: true } },
        _count: { select: { comments: true, members: true } },
      },
    });

    // Top topics by highest review score
    const topRated = await prisma.researchTopic.findMany({
      where: {
        reviews: { some: { score: { not: null } } },
      },
      include: {
        owner: { select: { name: true } },
        department: { select: { name: true } },
        reviews: { select: { score: true } },
        _count: { select: { comments: true, members: true } },
      },
      take: 10,
    });

    // Calculate average score for each
    const topRatedWithScore = topRated
      .map((topic: any) => {
        const scores = topic.reviews.filter((r: any) => r.score !== null).map((r: any) => r.score!);
        const avgScore = scores.length > 0 ? scores.reduce((a: number, b: number) => a + b, 0) / scores.length : 0;
        return { ...topic, avgScore };
      })
      .sort((a: any, b: any) => b.avgScore - a.avgScore);

    // Recently completed topics
    const recentCompleted = await prisma.researchTopic.findMany({
      where: { status: 'COMPLETED' },
      orderBy: { updatedAt: 'desc' },
      take: 10,
      include: {
        owner: { select: { name: true } },
        department: { select: { name: true } },
        _count: { select: { comments: true, members: true } },
      },
    });

    // Summary stats
    const totalCompleted = await prisma.researchTopic.count({ where: { status: 'COMPLETED' } });
    const totalInProgress = await prisma.researchTopic.count({ where: { status: 'IN_PROGRESS' } });
    const totalTopics = await prisma.researchTopic.count();

    return NextResponse.json({
      topViewed,
      topRated: topRatedWithScore,
      recentCompleted,
      stats: { totalCompleted, totalInProgress, totalTopics },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
  }
}
