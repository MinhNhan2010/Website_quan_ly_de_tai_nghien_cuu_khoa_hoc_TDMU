import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userRole = (session.user as any).role;
  if (userRole !== 'ADMIN') {
    return NextResponse.json({ error: 'Chỉ Admin mới có quyền xét duyệt' }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();

  // body: { decision: 'APPROVED' | 'REJECTED', advisorId?: string, feedback?: string }
  if (!body.decision || !['APPROVED', 'REJECTED'].includes(body.decision)) {
    return NextResponse.json({ error: 'Quyết định phải là APPROVED hoặc REJECTED' }, { status: 400 });
  }

  const topic = await prisma.researchTopic.findUnique({
    where: { id },
    include: { owner: { select: { id: true, name: true } } },
  });

  if (!topic) {
    return NextResponse.json({ error: 'Không tìm thấy đề tài' }, { status: 404 });
  }

  let newStatus = 'REJECTED';
  let updateData: any = { status: newStatus };

  if (body.decision === 'APPROVED') {
    newStatus = 'IN_PROGRESS';
    updateData = { status: newStatus };

    if (body.advisorId) {
      updateData.advisorId = body.advisorId;
    }
  }

  const updatedTopic = await prisma.researchTopic.update({
    where: { id },
    data: updateData,
    include: {
      owner: { select: { id: true, name: true } },
      advisor: { select: { id: true, name: true } },
    },
  });

  // Tạo review record
  await prisma.review.create({
    data: {
      topicId: id,
      reviewerId: (session.user as any).id,
      comment: body.feedback || null,
      decision: body.decision,
    },
  });

  // Thông báo cho sinh viên
  const statusText = body.decision === 'APPROVED' ? 'đã được phê duyệt ✅' : 'đã bị từ chối ❌';
  let message = `Đề tài "${topic.title}" của bạn ${statusText}.`;
  if (body.decision === 'APPROVED' && updatedTopic.advisor) {
    message += ` Giảng viên hướng dẫn: ${updatedTopic.advisor.name}.`;
  }
  if (body.feedback) {
    message += ` Nhận xét: ${body.feedback}`;
  }

  await prisma.notification.create({
    data: {
      userId: topic.owner.id,
      title: body.decision === 'APPROVED' ? 'Đề tài được phê duyệt' : 'Đề tài bị từ chối',
      message,
      type: body.decision === 'APPROVED' ? 'SUCCESS' : 'WARNING',
    },
  });

  return NextResponse.json(updatedTopic);
}
