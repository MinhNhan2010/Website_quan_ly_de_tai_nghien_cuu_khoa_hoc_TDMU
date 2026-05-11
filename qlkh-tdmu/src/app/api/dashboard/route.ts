import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  let topicFilter: any = {};
  if (userRole === 'LECTURER') {
    topicFilter = { OR: [{ ownerId: userId }, { advisorId: userId }] };
  } else if (userRole === 'STUDENT') {
    topicFilter = { members: { some: { userId } } };
  }

  const [totalTopics, activeTopics, completedTopics, pendingReviews, recentTopics, recentNotifications, allTopics] =
    await Promise.all([
      prisma.researchTopic.count({ where: topicFilter }),
      prisma.researchTopic.count({ where: { ...topicFilter, status: 'IN_PROGRESS' } }),
      prisma.researchTopic.count({ where: { ...topicFilter, status: 'COMPLETED' } }),
      prisma.researchTopic.count({
        where: userRole === 'ADMIN' ? { status: { in: ['PROPOSED', 'REVIEWING'] } } : { ...topicFilter, status: { in: ['PROPOSED', 'REVIEWING'] } },
      }),
      prisma.researchTopic.findMany({
        where: topicFilter,
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { owner: { select: { name: true } }, department: { select: { name: true } } },
      }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      // Lấy tất cả đề tài để tính chart data
      prisma.researchTopic.findMany({
        where: userRole === 'ADMIN' ? {} : topicFilter,
        select: { status: true, year: true, departmentId: true, department: { select: { name: true } } },
      }),
    ]);

  // === Chart Data ===

  // 1. Phân bổ theo trạng thái (Pie Chart)
  const statusCounts: Record<string, number> = {};
  allTopics.forEach(t => {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
  });
  const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
    name: status,
    value: count,
  }));

  // 2. Phân bổ theo khoa (Bar Chart)
  const deptCounts: Record<string, number> = {};
  allTopics.forEach(t => {
    const deptName = t.department?.name || 'Chưa phân khoa';
    deptCounts[deptName] = (deptCounts[deptName] || 0) + 1;
  });
  const departmentDistribution = Object.entries(deptCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // 3. Xu hướng theo năm (Area Chart)
  const yearCounts: Record<number, number> = {};
  allTopics.forEach(t => {
    yearCounts[t.year] = (yearCounts[t.year] || 0) + 1;
  });
  const currentYear = new Date().getFullYear();
  const yearlyTrend = [];
  for (let y = currentYear - 4; y <= currentYear; y++) {
    yearlyTrend.push({ year: String(y), count: yearCounts[y] || 0 });
  }

  return NextResponse.json({
    totalTopics,
    activeTopics,
    completedTopics,
    pendingReviews,
    recentTopics,
    recentNotifications,
    statusDistribution,
    departmentDistribution,
    yearlyTrend,
  });
}
