import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const profile = await prisma.scientificProfile.findUnique({ where: { userId } });

  return NextResponse.json(profile);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = (session.user as any).id;
  const body = await req.json();

  const profile = await prisma.scientificProfile.upsert({
    where: { userId },
    create: {
      userId,
      degree: body.degree || null,
      specialization: body.specialization || null,
      researchAreas: body.researchAreas || null,
      education: body.education || null,
      experience: body.experience || null,
      languages: body.languages || null,
    },
    update: {
      degree: body.degree || null,
      specialization: body.specialization || null,
      researchAreas: body.researchAreas || null,
      education: body.education || undefined,
      experience: body.experience || undefined,
      languages: body.languages || undefined,
    },
  });

  return NextResponse.json(profile);
}
