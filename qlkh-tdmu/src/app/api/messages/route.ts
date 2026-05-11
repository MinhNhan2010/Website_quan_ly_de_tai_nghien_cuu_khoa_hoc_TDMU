import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

// Lấy danh sách bạn chat (người đã từng nhắn tin)
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = (session.user as any).id;

    // Lấy tất cả tin nhắn liên quan đến user hiện tại
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: currentUserId },
          { receiverId: currentUserId }
        ]
      },
      include: {
        sender: { select: { id: true, name: true, email: true, role: true } },
        receiver: { select: { id: true, name: true, email: true, role: true } }
      },
      orderBy: { createdAt: 'desc' },
    });

    // Gom nhóm tin nhắn theo partner (người đang chat cùng)
    const partnersMap = new Map();

    messages.forEach((msg) => {
      // Xác định ai là người đang chat cùng user hiện tại
      const isCurrentUserSender = msg.senderId === currentUserId;
      const partnerId = isCurrentUserSender ? msg.receiverId : msg.senderId;
      const partnerUser = isCurrentUserSender ? msg.receiver : msg.sender;

      // Nếu chưa có người này trong map, thì thêm vào cùng tin nhắn mới nhất
      if (!partnersMap.has(partnerId)) {
        partnersMap.set(partnerId, {
          user: partnerUser,
          lastMessage: {
            content: msg.content,
            createdAt: msg.createdAt,
            isRead: msg.isRead,
            isMine: isCurrentUserSender
          },
          unreadCount: 0
        });
      }

      // Đếm số tin nhắn chưa đọc từ partner này gửi cho mình
      if (!isCurrentUserSender && !msg.isRead) {
        partnersMap.get(partnerId).unreadCount++;
      }
    });

    return NextResponse.json(Array.from(partnersMap.values()));
  } catch (error) {
    console.error('Error fetching chat partners:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Tạo tin nhắn mới
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = (session.user as any).id;
    const body = await req.json();
    const { receiverId, content } = body;

    if (!receiverId || !content || !content.trim()) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        senderId: currentUserId,
        receiverId,
        content: content.trim(),
        isRead: false
      },
      include: {
        sender: { select: { id: true, name: true, role: true } },
        receiver: { select: { id: true, name: true, role: true } }
      }
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
