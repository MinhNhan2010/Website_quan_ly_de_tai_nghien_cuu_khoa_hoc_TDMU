import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { readFile } from 'fs/promises';
import path from 'path';

// GET: Download a file
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const fileUpload = await prisma.fileUpload.findUnique({ where: { id } });
  if (!fileUpload) {
    return NextResponse.json({ error: 'File không tồn tại' }, { status: 404 });
  }

  try {
    const filePath = path.join(process.cwd(), 'public', fileUpload.filePath);
    const fileBuffer = await readFile(filePath);

    const mimeTypes: Record<string, string> = {
      DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      PPTX: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    };

    const contentType = mimeTypes[fileUpload.fileType] || 'application/octet-stream';

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(fileUpload.fileName)}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Không tìm thấy file trên hệ thống' }, { status: 404 });
  }
}
