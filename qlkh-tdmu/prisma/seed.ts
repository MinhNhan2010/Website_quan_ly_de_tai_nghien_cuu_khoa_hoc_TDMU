import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create departments
  const departments = await Promise.all([
    prisma.department.create({ data: { code: '057', name: 'Ban Khoa học và hợp tác quốc tế', type: 'BAN' } }),
    prisma.department.create({ data: { code: '047', name: 'Viện Công nghệ số', type: 'VIEN' } }),
    prisma.department.create({ data: { code: '067', name: 'Viện Kỹ thuật công nghệ', type: 'VIEN' } }),
    prisma.department.create({ data: { code: '052', name: 'Trường Kinh tế tài chính', type: 'TRUONG' } }),
    prisma.department.create({ data: { code: '051', name: 'Khoa Kiến trúc - Xây dựng', type: 'KHOA' } }),
    prisma.department.create({ data: { code: '008', name: 'Khoa Sư phạm', type: 'KHOA' } }),
    prisma.department.create({ data: { code: '041', name: 'Viện Đào tạo Y dược', type: 'VIEN' } }),
    prisma.department.create({ data: { code: '071', name: 'TT Đào tạo thiết kế vi mạch và AI', type: 'TRUNG_TAM' } }),
  ]);

  // Create programs
  await Promise.all([
    prisma.program.create({ data: { code: 'CNTT', name: 'Công nghệ thông tin', departmentId: departments[1].id } }),
    prisma.program.create({ data: { code: 'KTPM', name: 'Kỹ thuật phần mềm', departmentId: departments[1].id } }),
    prisma.program.create({ data: { code: 'HTTT', name: 'Hệ thống thông tin', departmentId: departments[1].id } }),
    prisma.program.create({ data: { code: 'DTVT', name: 'Điện tử viễn thông', departmentId: departments[2].id } }),
    prisma.program.create({ data: { code: 'QTKD', name: 'Quản trị kinh doanh', departmentId: departments[3].id } }),
    prisma.program.create({ data: { code: 'KT', name: 'Kế toán', departmentId: departments[3].id } }),
    prisma.program.create({ data: { code: 'XD', name: 'Xây dựng', departmentId: departments[4].id } }),
  ]);

  // Create users
  const adminPassword = await hash('admin123', 10);
  const gvPassword = await hash('gv123', 10);
  const svPassword = await hash('sv123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@tdmu.edu.vn',
      password: adminPassword,
      name: 'Nguyễn Văn Hùng',
      phone: '0901234567',
      role: 'ADMIN',
      departmentId: departments[0].id,
    },
  });

  const lecturer1 = await prisma.user.create({
    data: {
      email: 'gv@tdmu.edu.vn',
      password: gvPassword,
      name: 'TS. Trần Minh Tuấn',
      phone: '0912345678',
      role: 'LECTURER',
      departmentId: departments[1].id,
    },
  });

  const lecturer2 = await prisma.user.create({
    data: {
      email: 'gv2@tdmu.edu.vn',
      password: gvPassword,
      name: 'ThS. Lê Thị Hồng Nhung',
      phone: '0923456789',
      role: 'LECTURER',
      departmentId: departments[2].id,
    },
  });

  const student1 = await prisma.user.create({
    data: {
      email: 'sv@student.tdmu.edu.vn',
      password: svPassword,
      name: 'Phạm Đức Anh',
      phone: '0934567890',
      role: 'STUDENT',
      departmentId: departments[1].id,
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'sv2@student.tdmu.edu.vn',
      password: svPassword,
      name: 'Hoàng Thị Nghiên Cứu',
      phone: '0945678901',
      role: 'STUDENT',
      departmentId: departments[1].id,
    },
  });

  // Create research topics
  const topic1 = await prisma.researchTopic.create({
    data: {
      title: 'Ứng dụng trí tuệ nhân tạo trong phân tích dữ liệu y tế',
      description: 'Nghiên cứu áp dụng các mô hình AI/ML để phân tích và dự đoán bệnh lý từ dữ liệu y tế.',
      field: 'Trí tuệ nhân tạo',
      status: 'IN_PROGRESS',
      year: 2026,
      budget: 50000000,
      startDate: new Date('2026-01-15'),
      endDate: new Date('2026-12-15'),
      ownerId: lecturer1.id,
      advisorId: lecturer1.id,
      departmentId: departments[1].id,
    },
  });

  const topic2 = await prisma.researchTopic.create({
    data: {
      title: 'Phát triển hệ thống IoT giám sát môi trường',
      description: 'Xây dựng hệ thống IoT thu thập và phân tích dữ liệu môi trường trong khuôn viên trường.',
      field: 'Internet of Things',
      status: 'PROPOSED',
      year: 2026,
      budget: 30000000,
      ownerId: lecturer2.id,
      departmentId: departments[2].id,
    },
  });

  const topic3 = await prisma.researchTopic.create({
    data: {
      title: 'Nghiên cứu phương pháp dạy học STEM trong giáo dục',
      description: 'Đánh giá hiệu quả của phương pháp dạy học STEM tại các trường phổ thông.',
      field: 'Giáo dục',
      status: 'COMPLETED',
      year: 2025,
      budget: 20000000,
      startDate: new Date('2025-03-01'),
      endDate: new Date('2025-12-31'),
      ownerId: lecturer1.id,
      advisorId: lecturer1.id,
      departmentId: departments[5].id,
    },
  });

  const topic4 = await prisma.researchTopic.create({
    data: {
      title: 'Blockchain trong quản lý chuỗi cung ứng nông sản',
      description: 'Ứng dụng blockchain để truy xuất nguồn gốc và quản lý chuỗi cung ứng nông sản sạch.',
      field: 'Blockchain',
      status: 'REVIEWING',
      year: 2026,
      budget: 45000000,
      ownerId: lecturer2.id,
      departmentId: departments[1].id,
    },
  });

  // Add topic members
  await prisma.topicMember.createMany({
    data: [
      { topicId: topic1.id, userId: student1.id, role: 'MEMBER' },
      { topicId: topic1.id, userId: student2.id, role: 'MEMBER' },
      { topicId: topic3.id, userId: student1.id, role: 'LEADER' },
      { topicId: topic4.id, userId: student2.id, role: 'MEMBER' },
    ],
  });

  // Create reviews
  await prisma.review.createMany({
    data: [
      { topicId: topic1.id, reviewerId: admin.id, score: 8.5, comment: 'Đề tài có tính ứng dụng cao.', decision: 'APPROVED' },
      { topicId: topic3.id, reviewerId: admin.id, score: 9.0, comment: 'Kết quả nghiên cứu tốt.', decision: 'APPROVED' },
      { topicId: topic4.id, reviewerId: admin.id, score: 7.0, comment: 'Cần bổ sung thêm phương pháp nghiên cứu.', decision: 'PENDING' },
    ],
  });

  // Create scientific profiles
  await prisma.scientificProfile.create({
    data: {
      userId: lecturer1.id,
      degree: 'TS',
      specialization: 'Khoa học máy tính, Trí tuệ nhân tạo',
      researchAreas: 'Machine Learning, Deep Learning, Computer Vision',
      education: JSON.stringify([
        { degree: 'Tiến sĩ', school: 'ĐH Bách Khoa TP.HCM', year: 2018, major: 'Khoa học máy tính' },
        { degree: 'Thạc sĩ', school: 'ĐH Khoa học Tự nhiên', year: 2014, major: 'Công nghệ thông tin' },
      ]),
      languages: JSON.stringify([
        { language: 'Tiếng Anh', level: 'C1' },
        { language: 'Tiếng Nhật', level: 'N3' },
      ]),
    },
  });

  // Create publications
  await prisma.publication.createMany({
    data: [
      {
        userId: lecturer1.id,
        title: 'Deep Learning for Medical Image Analysis: A Survey',
        type: 'JOURNAL',
        scope: 'INTERNATIONAL',
        journal: 'IEEE Transactions on Medical Imaging',
        year: 2025,
        authors: 'Trần Minh Tuấn, Nguyễn Văn Hùng',
        doi: '10.1109/TMI.2025.001',
      },
      {
        userId: lecturer1.id,
        title: 'Ứng dụng CNN trong nhận dạng ảnh y tế',
        type: 'CONFERENCE',
        scope: 'DOMESTIC',
        journal: 'Hội nghị CNTT toàn quốc',
        year: 2024,
        authors: 'Trần Minh Tuấn, Lê Thị Hồng Nhung',
      },
      {
        userId: lecturer2.id,
        title: 'IoT-based Environmental Monitoring System',
        type: 'JOURNAL',
        scope: 'INTERNATIONAL',
        journal: 'Sensors Journal',
        year: 2025,
        authors: 'Lê Thị Hồng Nhung, Trần Minh Tuấn',
        doi: '10.3390/S2025.002',
      },
    ],
  });

  // Create notifications
  await prisma.notification.createMany({
    data: [
      { userId: admin.id, title: 'Đề tài mới được đề xuất', message: 'Đề tài "Blockchain trong quản lý chuỗi cung ứng nông sản" đang chờ xét duyệt.', type: 'INFO' },
      { userId: lecturer1.id, title: 'Đề tài được phê duyệt', message: 'Đề tài "Ứng dụng AI trong phân tích dữ liệu y tế" đã được phê duyệt.', type: 'SUCCESS' },
      { userId: student1.id, title: 'Bạn đã được thêm vào đề tài', message: 'Bạn được thêm vào đề tài "Ứng dụng AI trong phân tích dữ liệu y tế".', type: 'INFO' },
    ],
  });

  console.log('✅ Database seeded successfully!');
  console.log(`   📦 ${departments.length} departments`);
  console.log('   👤 5 users (1 admin, 2 lecturers, 2 students)');
  console.log('   📋 4 research topics');
  console.log('   📝 3 reviews');
  console.log('   📄 3 publications');
  console.log('   🔔 3 notifications');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
