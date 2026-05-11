import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import path from 'path';
import { writeFile, mkdir } from 'fs/promises';

// GET: List file uploads
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = session.user as any;
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  const where: any = {};

  // Students can only see their own files
  if (user.role === 'STUDENT') {
    where.uploaderId = user.id;
  }

  if (status && status !== 'ALL') {
    where.status = status;
  }

  const files = await prisma.fileUpload.findMany({
    where,
    include: {
      uploader: { select: { id: true, name: true, email: true, role: true } },
      reviewer: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(files);
}

// POST: Upload a new file
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = session.user as any;

  // Only students can upload
  if (user.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Chỉ sinh viên mới được upload file' }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const description = formData.get('description') as string;

    if (!file) {
      return NextResponse.json({ error: 'Không có file được chọn' }, { status: 400 });
    }

    // Validate file type
    const fileName = file.name;
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (!ext || !['docx', 'pptx'].includes(ext)) {
      return NextResponse.json(
        { error: 'Chỉ chấp nhận file Word (.docx) và PowerPoint (.pptx)' },
        { status: 400 }
      );
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'Kích thước file không được vượt quá 10MB' },
        { status: 400 }
      );
    }

    // Create uploads directory if not exists
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const safeFileName = `${timestamp}_${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const filePath = path.join(uploadsDir, safeFileName);

    // Write file to disk
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save to database
    const fileUpload = await prisma.fileUpload.create({
      data: {
        fileName: fileName,
        fileType: ext.toUpperCase(),
        fileSize: file.size,
        filePath: `/uploads/${safeFileName}`,
        description: description || null,
        uploaderId: user.id,
      },
      include: {
        uploader: { select: { id: true, name: true, email: true, role: true } },
      },
    });

    return NextResponse.json(fileUpload, { status: 201 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Lỗi khi upload file' }, { status: 500 });
  }
}
