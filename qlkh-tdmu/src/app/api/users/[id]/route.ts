import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { hash } from 'bcryptjs';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRole = (session.user as any).role;
    if (userRole !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const body = await req.json();

    // Check user exists
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return NextResponse.json({ error: 'Không tìm thấy tài khoản' }, { status: 404 });
    }

    // Check email unique if changed
    if (body.email && body.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({ where: { email: body.email } });
      if (emailExists) {
        return NextResponse.json({ error: 'Email đã tồn tại trong hệ thống' }, { status: 400 });
      }
    }

    // Build update data
    const updateData: any = {};
    if (body.name) updateData.name = body.name;
    if (body.email) updateData.email = body.email;
    if (body.phone !== undefined) updateData.phone = body.phone || null;
    if (body.role) updateData.role = body.role;
    if (body.departmentId !== undefined) updateData.departmentId = body.departmentId || null;
    if (body.password && body.password.trim()) {
      updateData.password = await hash(body.password, 10);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true, email: true, name: true, phone: true, role: true, createdAt: true,
        department: { select: { id: true, name: true } },
        departmentId: true,
      },
    });

    return NextResponse.json(user);
  } catch (error: any) {
    return NextResponse.json({ error: 'Có lỗi xảy ra khi cập nhật tài khoản' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRole = (session.user as any).role;
    if (userRole !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const currentUserId = (session.user as any).id;

    // Cannot delete self
    if (id === currentUserId) {
      return NextResponse.json({ error: 'Không thể xóa tài khoản đang đăng nhập' }, { status: 400 });
    }

    // Check user exists
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json({ error: 'Không tìm thấy tài khoản' }, { status: 404 });
    }

    // Delete related data then user
    await prisma.$transaction(async (tx) => {
      await tx.notification.deleteMany({ where: { userId: id } });
      await tx.publication.deleteMany({ where: { userId: id } });
      await tx.scientificProfile.deleteMany({ where: { userId: id } });
      await tx.review.deleteMany({ where: { reviewerId: id } });
      await tx.topicMember.deleteMany({ where: { userId: id } });
      await tx.studentRegistration.deleteMany({ where: { studentId: id } });
      // Don't delete owned/advised topics, just unlink
      await tx.researchTopic.updateMany({ where: { advisorId: id }, data: { advisorId: null } });
      // For owned topics, we need to handle differently - delete if no other members
      const ownedTopics = await tx.researchTopic.findMany({ where: { ownerId: id } });
      for (const topic of ownedTopics) {
        const memberCount = await tx.topicMember.count({ where: { topicId: topic.id } });
        if (memberCount === 0) {
          await tx.review.deleteMany({ where: { topicId: topic.id } });
          await tx.researchTopic.delete({ where: { id: topic.id } });
        }
      }
      await tx.user.delete({ where: { id } });
    });

    return NextResponse.json({ success: true, message: 'Đã xóa tài khoản thành công' });
  } catch (error: any) {
    console.error('Delete user error:', error);
    return NextResponse.json({ error: 'Có lỗi xảy ra khi xóa tài khoản' }, { status: 500 });
  }
}
