import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { users: true, programs: true, topics: true } } },
  });
  return NextResponse.json(departments);
}

export async function POST(req: Request) {
  const body = await req.json();
  const dept = await prisma.department.create({
    data: { code: body.code, name: body.name, type: body.type || 'KHOA' },
  });
  return NextResponse.json(dept, { status: 201 });
}
