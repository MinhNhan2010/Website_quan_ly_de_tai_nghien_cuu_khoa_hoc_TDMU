import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hash } from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Validate required fields
    const required = ['mssv', 'ho', 'ten', 'maLop', 'dienThoai', 'email', 'departmentId', 'programId'];
    const missing = required.filter(f => !body[f]);
    if (missing.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin bắt buộc',
        attrError: missing,
      });
    }

    // Check email format
    if (!body.email.endsWith('@student.tdmu.edu.vn')) {
      return NextResponse.json({
        success: false,
        message: 'Email phải thuộc @student.tdmu.edu.vn',
        attrError: ['email'],
      });
    }

    // Create or find user
    let user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      const password = await hash(body.mssv, 10);
      user = await prisma.user.create({
        data: {
          email: body.email,
          password,
          name: `${body.ho} ${body.ten}`,
          phone: body.dienThoai,
          role: 'STUDENT',
          departmentId: body.departmentId,
        },
      });
    }

    // Check existing registration
    const existing = await prisma.studentRegistration.findFirst({
      where: { studentId: user.id, mssv: body.mssv },
    });
    if (existing) {
      return NextResponse.json({
        success: false,
        message: 'MSSV đã được đăng ký trong hệ thống',
        attrError: ['mssv'],
      });
    }

    // Create registration
    await prisma.studentRegistration.create({
      data: {
        studentId: user.id,
        mssv: body.mssv,
        className: body.maLop,
        programId: body.programId,
        address: body.diaChi || null,
      },
    });

    return NextResponse.json({ success: true, message: 'Đăng ký thành công!' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: 'Có lỗi xảy ra, vui lòng thử lại' }, { status: 500 });
  }
}
