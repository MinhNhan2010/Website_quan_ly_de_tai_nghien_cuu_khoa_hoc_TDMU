-- =====================================================
-- QLKH-TDMU: Quản Lý Khoa Học - Trường ĐH Thủ Dầu Một
-- SQL Server Seed Data
-- =====================================================

-- Xóa dữ liệu cũ (theo thứ tự quan hệ khóa ngoại)
DELETE FROM [Notification];
DELETE FROM [Publication];
DELETE FROM [ScientificProfile];
DELETE FROM [Review];
DELETE FROM [TopicMember];
DELETE FROM [ResearchTopic];
DELETE FROM [StudentRegistration];
DELETE FROM [Program];
DELETE FROM [User];
DELETE FROM [Department];
GO

-- =====================================================
-- 1. DEPARTMENT (Khoa / Phòng ban)
-- =====================================================
INSERT INTO [Department] ([id], [code], [name], [type], [createdAt]) VALUES
('dept001', 'CNTT', N'Khoa Công nghệ Thông tin', 'KHOA', '2025-01-01T00:00:00'),
('dept002', 'KTPM', N'Khoa Kỹ thuật Phần mềm', 'KHOA', '2025-01-01T00:00:00'),
('dept003', 'QTKD', N'Khoa Quản trị Kinh doanh', 'KHOA', '2025-01-01T00:00:00'),
('dept004', 'NNA', N'Khoa Ngoại ngữ - Tiếng Anh', 'KHOA', '2025-01-01T00:00:00'),
('dept005', 'KHTN', N'Khoa Khoa học Tự nhiên', 'KHOA', '2025-01-01T00:00:00'),
('dept006', 'GDTH', N'Khoa Giáo dục Tiểu học', 'KHOA', '2025-01-01T00:00:00'),
('dept007', 'QLKH', N'Phòng Quản lý Khoa học', 'BAN', '2025-01-01T00:00:00'),
('dept008', 'YD', N'Khoa Y Dược', 'KHOA', '2025-01-01T00:00:00');
GO

-- =====================================================
-- 2. USER (Người dùng: Admin, Giảng viên, Sinh viên)
-- =====================================================
-- Mật khẩu mặc định: admin / lecturer / student (plaintext cho dễ test)
-- Lưu ý: Trong production cần hash bcrypt

-- ADMIN (Đăng nhập: admin / admin)
INSERT INTO [User] ([id], [email], [password], [name], [phone], [role], [departmentId], [createdAt], [updatedAt]) VALUES
('usr_admin01', 'admin', 'admin', N'Nguyễn Văn Admin', '0901000001', 'ADMIN', 'dept007', '2025-01-15T08:00:00', '2025-01-15T08:00:00'),
('usr_admin02', 'admin2', 'admin2', N'Trần Thị Quản Lý', '0901000002', 'ADMIN', 'dept007', '2025-02-01T08:00:00', '2025-02-01T08:00:00');

-- GIẢNG VIÊN (Đăng nhập: lecturer1 / lecturer1, lecturer2 / lecturer2, ...)
INSERT INTO [User] ([id], [email], [password], [name], [phone], [role], [departmentId], [createdAt], [updatedAt]) VALUES
('usr_gv01', 'lecturer1', 'lecturer1', N'Nguyễn Văn An', '0912000001', 'LECTURER', 'dept001', '2025-01-20T08:00:00', '2025-01-20T08:00:00'),
('usr_gv02', 'lecturer2', 'lecturer2', N'Trần Thị Bình', '0912000002', 'LECTURER', 'dept001', '2025-01-20T08:00:00', '2025-01-20T08:00:00'),
('usr_gv03', 'lecturer3', 'lecturer3', N'Lê Văn Cảnh', '0912000003', 'LECTURER', 'dept002', '2025-01-20T08:00:00', '2025-01-20T08:00:00'),
('usr_gv04', 'lecturer4', 'lecturer4', N'Phạm Thị Dung', '0912000004', 'LECTURER', 'dept003', '2025-01-20T08:00:00', '2025-01-20T08:00:00'),
('usr_gv05', 'lecturer5', 'lecturer5', N'Hoàng Văn Minh', '0912000005', 'LECTURER', 'dept005', '2025-02-01T08:00:00', '2025-02-01T08:00:00'),
('usr_gv06', 'lecturer6', 'lecturer6', N'Vũ Thị Hương', '0912000006', 'LECTURER', 'dept001', '2025-02-10T08:00:00', '2025-02-10T08:00:00'),
('usr_gv07', 'lecturer7', 'lecturer7', N'Đoàn Văn Thành', '0912000007', 'LECTURER', 'dept008', '2025-02-10T08:00:00', '2025-02-10T08:00:00');

-- SINH VIÊN (Đăng nhập: student1 / student1, student2 / student2, ...)
INSERT INTO [User] ([id], [email], [password], [name], [phone], [role], [departmentId], [createdAt], [updatedAt]) VALUES
('usr_sv01', 'student1', 'student1', N'Trần Minh Tuấn', '0933000001', 'STUDENT', 'dept001', '2025-03-01T08:00:00', '2025-03-01T08:00:00'),
('usr_sv02', 'student2', 'student2', N'Lê Thị Hồng Nhung', '0933000002', 'STUDENT', 'dept001', '2025-03-01T08:00:00', '2025-03-01T08:00:00'),
('usr_sv03', 'student3', 'student3', N'Phạm Quốc Đạt', '0933000003', 'STUDENT', 'dept002', '2025-03-01T08:00:00', '2025-03-01T08:00:00'),
('usr_sv04', 'student4', 'student4', N'Nguyễn Thị Mai', '0933000004', 'STUDENT', 'dept001', '2025-03-05T08:00:00', '2025-03-05T08:00:00'),
('usr_sv05', 'student5', 'student5', N'Võ Hoàng Long', '0933000005', 'STUDENT', 'dept003', '2025-03-05T08:00:00', '2025-03-05T08:00:00'),
('usr_sv06', 'student6', 'student6', N'Đặng Thùy Linh', '0933000006', 'STUDENT', 'dept002', '2025-03-10T08:00:00', '2025-03-10T08:00:00'),
('usr_sv07', 'student7', 'student7', N'Bùi Thanh Phong', '0933000007', 'STUDENT', 'dept005', '2025-03-10T08:00:00', '2025-03-10T08:00:00'),
('usr_sv08', 'student8', 'student8', N'Huỳnh Ngọc Trâm', '0933000008', 'STUDENT', 'dept001', '2025-03-15T08:00:00', '2025-03-15T08:00:00');
GO

-- =====================================================
-- 3. PROGRAM (Chương trình đào tạo)
-- =====================================================
INSERT INTO [Program] ([id], [code], [name], [departmentId], [createdAt]) VALUES
('prog001', 'CNTT-CLC', N'Công nghệ Thông tin - Chất lượng cao', 'dept001', '2025-01-01T00:00:00'),
('prog002', 'CNTT-DT', N'Công nghệ Thông tin - Đại trà', 'dept001', '2025-01-01T00:00:00'),
('prog003', 'KTPM-DT', N'Kỹ thuật Phần mềm - Đại trà', 'dept002', '2025-01-01T00:00:00'),
('prog004', 'QTKD-DT', N'Quản trị Kinh doanh - Đại trà', 'dept003', '2025-01-01T00:00:00'),
('prog005', 'KHTN-DT', N'Khoa học Tự nhiên - Đại trà', 'dept005', '2025-01-01T00:00:00'),
('prog006', 'YD-DT', N'Y Dược - Đại trà', 'dept008', '2025-01-01T00:00:00');
GO

-- =====================================================
-- 4. STUDENT REGISTRATION (Đăng ký sinh viên NCKH)
-- =====================================================
INSERT INTO [StudentRegistration] ([id], [studentId], [mssv], [className], [programId], [address], [status], [createdAt], [updatedAt]) VALUES
('reg001', 'usr_sv01', '2100001', 'D21CNTT01', 'prog001', N'Thủ Dầu Một, Bình Dương', 'APPROVED', '2025-09-01T08:00:00', '2025-09-05T10:00:00'),
('reg002', 'usr_sv02', '2100002', 'D21CNTT01', 'prog002', N'Dĩ An, Bình Dương', 'APPROVED', '2025-09-01T08:00:00', '2025-09-05T10:00:00'),
('reg003', 'usr_sv03', '2100003', 'D21KTPM01', 'prog003', N'Thuận An, Bình Dương', 'APPROVED', '2025-09-02T08:00:00', '2025-09-06T10:00:00'),
('reg004', 'usr_sv04', '2100004', 'D21CNTT02', 'prog002', N'TP. Hồ Chí Minh', 'APPROVED', '2025-09-03T08:00:00', '2025-09-07T10:00:00'),
('reg005', 'usr_sv05', '2100005', 'D21QTKD01', 'prog004', N'Bến Cát, Bình Dương', 'PENDING', '2025-09-10T08:00:00', '2025-09-10T08:00:00'),
('reg006', 'usr_sv06', '2100006', 'D21KTPM02', 'prog003', N'Tân Uyên, Bình Dương', 'APPROVED', '2025-09-12T08:00:00', '2025-09-15T10:00:00'),
('reg007', 'usr_sv07', '2100007', 'D21KHTN01', 'prog005', N'Thủ Dầu Một, Bình Dương', 'REJECTED', '2025-09-15T08:00:00', '2025-09-18T10:00:00'),
('reg008', 'usr_sv08', '2100008', 'D21CNTT03', 'prog001', N'Dĩ An, Bình Dương', 'PENDING', '2025-10-01T08:00:00', '2025-10-01T08:00:00');
GO

-- =====================================================
-- 5. RESEARCH TOPIC (Đề tài nghiên cứu khoa học)
-- =====================================================
INSERT INTO [ResearchTopic] ([id], [title], [description], [field], [startDate], [endDate], [status], [budget], [year], [ownerId], [advisorId], [departmentId], [createdAt], [updatedAt]) VALUES
('topic001',
  N'Ứng dụng Machine Learning trong phát hiện mã độc trên thiết bị IoT',
  N'Nghiên cứu và xây dựng hệ thống phát hiện mã độc trên các thiết bị IoT sử dụng các thuật toán Machine Learning như Random Forest, SVM và Deep Learning.',
  N'Trí tuệ nhân tạo', '2025-10-01', '2026-04-30', 'IN_PROGRESS', 15000000, 2026,
  'usr_gv01', 'usr_gv02', 'dept001', '2025-09-15T08:00:00', '2025-10-01T08:00:00'),

('topic002',
  N'Xây dựng hệ thống quản lý thư viện số dựa trên công nghệ Blockchain',
  N'Phát triển hệ thống thư viện số sử dụng Blockchain để đảm bảo tính minh bạch và bảo mật trong quản lý tài liệu học thuật.',
  N'Công nghệ phần mềm', '2025-11-01', '2026-05-31', 'IN_PROGRESS', 12000000, 2026,
  'usr_gv03', 'usr_gv01', 'dept002', '2025-10-01T08:00:00', '2025-11-01T08:00:00'),

('topic003',
  N'Phân tích dữ liệu lớn trong dự đoán xu hướng thương mại điện tử tại Việt Nam',
  N'Sử dụng các công cụ Big Data để phân tích và dự đoán xu hướng mua sắm trực tuyến, hỗ trợ doanh nghiệp vừa và nhỏ ra quyết định kinh doanh.',
  N'Khoa học dữ liệu', '2026-01-01', '2026-06-30', 'PROPOSED', 10000000, 2026,
  'usr_sv01', 'usr_gv02', 'dept001', '2025-12-01T08:00:00', '2025-12-01T08:00:00'),

('topic004',
  N'Nghiên cứu ảnh hưởng của chuyển đổi số đến hiệu quả hoạt động doanh nghiệp SME',
  N'Khảo sát và đánh giá tác động của việc áp dụng công nghệ số đối với năng suất và hiệu quả kinh doanh của các doanh nghiệp vừa và nhỏ tại Bình Dương.',
  N'Quản trị kinh doanh', '2025-10-15', '2026-04-15', 'COMPLETED', 8000000, 2026,
  'usr_gv04', NULL, 'dept003', '2025-09-20T08:00:00', '2026-02-28T08:00:00'),

('topic005',
  N'Thiết kế hệ thống nhận diện khuôn mặt sử dụng Deep Learning cho điểm danh tự động',
  N'Xây dựng hệ thống điểm danh sinh viên tự động sử dụng công nghệ nhận dạng khuôn mặt dựa trên mạng CNN và Transfer Learning.',
  N'Thị giác máy tính', '2026-01-15', '2026-07-15', 'REVIEWING', 20000000, 2026,
  'usr_sv03', 'usr_gv03', 'dept002', '2025-12-20T08:00:00', '2026-01-10T08:00:00'),

('topic006',
  N'Phát triển ứng dụng di động hỗ trợ chẩn đoán bệnh da liễu bằng AI',
  N'Xây dựng ứng dụng di động tích hợp AI để hỗ trợ chẩn đoán sơ bộ các bệnh da liễu phổ biến từ hình ảnh chụp bằng điện thoại thông minh.',
  N'Y tế số', '2026-02-01', '2026-08-31', 'PROPOSED', 25000000, 2026,
  'usr_gv07', 'usr_gv05', 'dept008', '2026-01-15T08:00:00', '2026-01-15T08:00:00'),

('topic007',
  N'Đánh giá hiệu suất các framework JavaScript hiện đại trong phát triển Web',
  N'So sánh và đánh giá hiệu suất của React, Vue.js, Angular và Svelte trong các kịch bản thực tế phát triển ứng dụng web.',
  N'Công nghệ Web', '2025-09-01', '2026-02-28', 'COMPLETED', 5000000, 2026,
  'usr_sv02', 'usr_gv06', 'dept001', '2025-08-15T08:00:00', '2026-02-28T08:00:00'),

('topic008',
  N'Ứng dụng xử lý ngôn ngữ tự nhiên trong phân tích cảm xúc bình luận tiếng Việt',
  N'Nghiên cứu và xây dựng mô hình NLP phân tích cảm xúc (sentiment analysis) cho các bình luận, đánh giá sản phẩm bằng tiếng Việt trên mạng xã hội.',
  N'Xử lý ngôn ngữ tự nhiên', '2026-03-01', '2026-09-30', 'PROPOSED', 18000000, 2026,
  'usr_gv01', NULL, 'dept001', '2026-02-15T08:00:00', '2026-02-15T08:00:00'),

('topic009',
  N'Nghiên cứu giải pháp năng lượng tái tạo cho khuôn viên đại học xanh',
  N'Khảo sát và đề xuất phương án lắp đặt hệ thống năng lượng mặt trời kết hợp quản lý thông minh cho khuôn viên trường ĐH Thủ Dầu Một.',
  N'Năng lượng tái tạo', '2026-02-01', '2026-10-31', 'REVIEWING', 30000000, 2026,
  'usr_gv05', 'usr_gv01', 'dept005', '2026-01-20T08:00:00', '2026-02-01T08:00:00'),

('topic010',
  N'Xây dựng Chatbot tư vấn tuyển sinh sử dụng mô hình ngôn ngữ lớn LLM',
  N'Phát triển chatbot thông minh tích hợp LLM để tư vấn tuyển sinh, trả lời câu hỏi thường gặp cho thí sinh và phụ huynh.',
  N'Trí tuệ nhân tạo', '2025-11-01', '2026-03-31', 'IN_PROGRESS', 15000000, 2026,
  'usr_gv06', 'usr_gv01', 'dept001', '2025-10-15T08:00:00', '2025-11-01T08:00:00');
GO

-- =====================================================
-- 6. TOPIC MEMBER (Thành viên đề tài)
-- =====================================================
INSERT INTO [TopicMember] ([id], [topicId], [userId], [role], [joinedAt]) VALUES
-- Topic 1: ML & IoT
('tm001', 'topic001', 'usr_gv01', 'LEADER', '2025-10-01T08:00:00'),
('tm002', 'topic001', 'usr_sv01', 'MEMBER', '2025-10-05T08:00:00'),
('tm003', 'topic001', 'usr_sv04', 'MEMBER', '2025-10-05T08:00:00'),
-- Topic 2: Blockchain Library
('tm004', 'topic002', 'usr_gv03', 'LEADER', '2025-11-01T08:00:00'),
('tm005', 'topic002', 'usr_sv03', 'MEMBER', '2025-11-05T08:00:00'),
('tm006', 'topic002', 'usr_sv06', 'MEMBER', '2025-11-05T08:00:00'),
-- Topic 3: Big Data E-commerce
('tm007', 'topic003', 'usr_sv01', 'LEADER', '2026-01-01T08:00:00'),
('tm008', 'topic003', 'usr_sv02', 'MEMBER', '2026-01-03T08:00:00'),
-- Topic 4: Digital Transformation
('tm009', 'topic004', 'usr_gv04', 'LEADER', '2025-10-15T08:00:00'),
('tm010', 'topic004', 'usr_sv05', 'MEMBER', '2025-10-20T08:00:00'),
-- Topic 5: Face Recognition
('tm011', 'topic005', 'usr_sv03', 'LEADER', '2026-01-15T08:00:00'),
('tm012', 'topic005', 'usr_sv06', 'MEMBER', '2026-01-18T08:00:00'),
-- Topic 7: JS Framework Benchmark
('tm013', 'topic007', 'usr_sv02', 'LEADER', '2025-09-01T08:00:00'),
('tm014', 'topic007', 'usr_sv08', 'MEMBER', '2025-09-05T08:00:00'),
-- Topic 10: Chatbot LLM
('tm015', 'topic010', 'usr_gv06', 'LEADER', '2025-11-01T08:00:00'),
('tm016', 'topic010', 'usr_sv04', 'MEMBER', '2025-11-10T08:00:00'),
('tm017', 'topic010', 'usr_sv08', 'MEMBER', '2025-11-10T08:00:00');
GO

-- =====================================================
-- 7. REVIEW (Phản biện / Đánh giá đề tài)
-- =====================================================
INSERT INTO [Review] ([id], [topicId], [reviewerId], [score], [comment], [decision], [reviewedAt]) VALUES
('rev001', 'topic001', 'usr_gv02', 8.5, N'Đề tài có tính ứng dụng cao, phương pháp nghiên cứu phù hợp. Cần bổ sung thêm phần tổng quan tài liệu về IoT security.', 'APPROVED', '2025-09-25T10:00:00'),
('rev002', 'topic001', 'usr_gv05', 7.8, N'Nội dung nghiên cứu tốt, đề xuất mở rộng thêm so sánh với các phương pháp truyền thống.', 'APPROVED', '2025-09-26T14:00:00'),
('rev003', 'topic002', 'usr_gv01', 8.0, N'Ý tưởng sáng tạo. Cần làm rõ hơn kiến trúc hệ thống và chi phí triển khai Blockchain.', 'APPROVED', '2025-10-20T10:00:00'),
('rev004', 'topic004', 'usr_gv01', 9.0, N'Đề tài thiết thực, có giá trị thực tiễn cho các doanh nghiệp tại Bình Dương. Kết quả nghiên cứu rõ ràng.', 'APPROVED', '2026-02-20T10:00:00'),
('rev005', 'topic005', 'usr_gv01', 7.0, N'Đề tài có tiềm năng nhưng cần bổ sung phân tích về vấn đề quyền riêng tư khi sử dụng nhận diện khuôn mặt.', 'REVISION', '2026-01-05T10:00:00'),
('rev006', 'topic005', 'usr_gv06', 6.5, N'Cần cải thiện phương pháp luận, bổ sung bộ dữ liệu đa dạng hơn.', 'REVISION', '2026-01-08T14:00:00'),
('rev007', 'topic007', 'usr_gv01', 8.8, N'Nghiên cứu có tính benchmark rõ ràng, kết quả đáng tin cậy và có giá trị tham khảo cho giảng dạy.', 'APPROVED', '2026-02-25T10:00:00'),
('rev008', 'topic009', 'usr_gv02', 8.2, N'Đề tài có ý nghĩa thực tiễn lớn. Cần bổ sung phân tích chi phí - lợi ích chi tiết hơn.', 'PENDING', '2026-02-05T10:00:00'),
('rev009', 'topic003', 'usr_gv06', NULL, NULL, 'PENDING', '2026-01-10T10:00:00'),
('rev010', 'topic010', 'usr_gv02', 8.0, N'Ứng dụng LLM trong tư vấn tuyển sinh rất phù hợp xu hướng. Cần đánh giá kỹ về hallucination.', 'APPROVED', '2025-10-25T10:00:00');
GO

-- =====================================================
-- 8. SCIENTIFIC PROFILE (Hồ sơ khoa học giảng viên)
-- =====================================================
INSERT INTO [ScientificProfile] ([id], [userId], [degree], [specialization], [education], [experience], [languages], [researchAreas], [createdAt], [updatedAt]) VALUES
('sp001', 'usr_gv01', 'TS', N'Trí tuệ nhân tạo',
  N'[{"school":"ĐH Bách khoa TP.HCM","degree":"Cử nhân CNTT","year":2010},{"school":"ĐH Quốc gia Singapore (NUS)","degree":"Tiến sĩ Khoa học Máy tính","year":2016}]',
  N'[{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2016,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh","Tiếng Nhật"]',
  N'Machine Learning, Deep Learning, Computer Vision, IoT Security',
  '2025-02-01T08:00:00', '2025-02-01T08:00:00'),

('sp002', 'usr_gv02', 'TS', N'Khoa học dữ liệu',
  N'[{"school":"ĐH Khoa học Tự nhiên TP.HCM","degree":"Cử nhân Toán - Tin","year":2008},{"school":"ĐH Công nghệ Sydney (UTS)","degree":"Tiến sĩ Khoa học Dữ liệu","year":2014}]',
  N'[{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2014,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh"]',
  N'Big Data, Data Mining, Statistical Learning, NLP',
  '2025-02-01T08:00:00', '2025-02-01T08:00:00'),

('sp003', 'usr_gv03', 'ThS', N'Công nghệ phần mềm',
  N'[{"school":"ĐH Cần Thơ","degree":"Cử nhân CNTT","year":2012},{"school":"ĐH Bách khoa TP.HCM","degree":"Thạc sĩ Công nghệ Phần mềm","year":2015}]',
  N'[{"org":"FPT Software","role":"Senior Developer","from":2015,"to":2018},{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2018,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh"]',
  N'Software Engineering, Blockchain, Cloud Computing, DevOps',
  '2025-02-01T08:00:00', '2025-02-01T08:00:00'),

('sp004', 'usr_gv04', 'TS', N'Quản trị kinh doanh',
  N'[{"school":"ĐH Kinh tế TP.HCM","degree":"Cử nhân QTKD","year":2009},{"school":"ĐH Kinh tế TP.HCM","degree":"Tiến sĩ Quản trị Kinh doanh","year":2017}]',
  N'[{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2017,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh"]',
  N'Digital Transformation, SME Management, Business Analytics',
  '2025-02-15T08:00:00', '2025-02-15T08:00:00'),

('sp005', 'usr_gv05', 'PGS', N'Vật lý ứng dụng',
  N'[{"school":"ĐH Khoa học Tự nhiên TP.HCM","degree":"Cử nhân Vật lý","year":2005},{"school":"ĐH Quốc gia Hà Nội","degree":"Tiến sĩ Vật lý","year":2011}]',
  N'[{"org":"ĐH Thủ Dầu Một","role":"Phó Giáo sư","from":2011,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh","Tiếng Pháp"]',
  N'Renewable Energy, Solar Cells, Nanomaterials, Environmental Physics',
  '2025-02-15T08:00:00', '2025-02-15T08:00:00'),

('sp006', 'usr_gv06', 'ThS', N'Khoa học máy tính',
  N'[{"school":"ĐH Sư phạm Kỹ thuật TP.HCM","degree":"Cử nhân CNTT","year":2014},{"school":"ĐH Bách khoa TP.HCM","degree":"Thạc sĩ Khoa học Máy tính","year":2018}]',
  N'[{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2018,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh"]',
  N'Web Development, NLP, Chatbot, LLM Applications',
  '2025-03-01T08:00:00', '2025-03-01T08:00:00'),

('sp007', 'usr_gv07', 'TS', N'Y học',
  N'[{"school":"ĐH Y Dược TP.HCM","degree":"Bác sĩ Đa khoa","year":2010},{"school":"ĐH Y Dược TP.HCM","degree":"Tiến sĩ Y học","year":2018}]',
  N'[{"org":"BV Đa khoa Bình Dương","role":"Bác sĩ","from":2010,"to":2019},{"org":"ĐH Thủ Dầu Một","role":"Giảng viên","from":2019,"to":null}]',
  N'["Tiếng Việt","Tiếng Anh"]',
  N'Medical AI, Dermatology, Digital Health, Telemedicine',
  '2025-03-01T08:00:00', '2025-03-01T08:00:00');
GO

-- =====================================================
-- 9. PUBLICATION (Công bố khoa học)
-- =====================================================
INSERT INTO [Publication] ([id], [userId], [title], [type], [scope], [journal], [year], [authors], [doi], [description], [createdAt], [updatedAt]) VALUES
('pub001', 'usr_gv01', N'A Deep Learning Approach for Malware Detection in IoT Devices', 'JOURNAL', 'INTERNATIONAL',
  'IEEE Internet of Things Journal', 2025, N'Nguyễn Văn An, Trần Thị Bình, John Smith', '10.1109/JIOT.2025.001234',
  N'Bài báo đề xuất phương pháp phát hiện mã độc trên thiết bị IoT sử dụng CNN kết hợp LSTM.', '2025-06-01T08:00:00', '2025-06-01T08:00:00'),

('pub002', 'usr_gv01', N'Ứng dụng Transfer Learning trong nhận diện đối tượng thời gian thực', 'JOURNAL', 'DOMESTIC',
  N'Tạp chí Khoa học và Công nghệ - ĐH Thủ Dầu Một', 2024, N'Nguyễn Văn An, Vũ Thị Hương', NULL,
  N'Nghiên cứu áp dụng kỹ thuật Transfer Learning với YOLOv8 cho bài toán nhận diện đối tượng.', '2024-12-01T08:00:00', '2024-12-01T08:00:00'),

('pub003', 'usr_gv02', N'Big Data Analytics for Predicting E-commerce Trends in Southeast Asia', 'CONFERENCE', 'INTERNATIONAL',
  'IEEE International Conference on Big Data 2025', 2025, N'Trần Thị Bình, Nguyễn Văn An, Li Wei', '10.1109/BigData.2025.005678',
  N'Phân tích dữ liệu lớn để dự đoán xu hướng thương mại điện tử tại khu vực Đông Nam Á.', '2025-09-01T08:00:00', '2025-09-01T08:00:00'),

('pub004', 'usr_gv03', N'Blockchain-based Academic Document Verification System', 'CONFERENCE', 'INTERNATIONAL',
  'ACM Symposium on Applied Computing 2025', 2025, N'Lê Văn Cảnh, Nguyễn Văn An', '10.1145/SAC.2025.003456',
  N'Hệ thống xác minh văn bằng học thuật dựa trên Blockchain Ethereum.', '2025-04-01T08:00:00', '2025-04-01T08:00:00'),

('pub005', 'usr_gv04', N'Tác động của chuyển đổi số đến hiệu quả hoạt động doanh nghiệp SME tại Bình Dương', 'JOURNAL', 'DOMESTIC',
  N'Tạp chí Kinh tế và Phát triển', 2025, N'Phạm Thị Dung', NULL,
  N'Nghiên cứu thực nghiệm về tác động của chuyển đổi số đến 150 doanh nghiệp SME tại Bình Dương.', '2025-11-01T08:00:00', '2025-11-01T08:00:00'),

('pub006', 'usr_gv05', N'High-Efficiency Perovskite Solar Cells with Novel ETL Materials', 'JOURNAL', 'INTERNATIONAL',
  'Advanced Energy Materials', 2024, N'Hoàng Văn Minh, Tanaka K., Nguyễn V.A.', '10.1002/aenm.2024.007890',
  N'Phát triển vật liệu lớp truyền điện tử mới cho pin mặt trời perovskite hiệu suất cao.', '2024-08-01T08:00:00', '2024-08-01T08:00:00'),

('pub007', 'usr_gv05', N'Renewable Energy Solutions for Smart Campus: A Case Study', 'CONFERENCE', 'INTERNATIONAL',
  'International Conference on Renewable Energy 2025', 2025, N'Hoàng Văn Minh, Trần Thị Bình', '10.1016/ICRE.2025.001122',
  N'Nghiên cứu điển hình về triển khai năng lượng tái tạo cho khuôn viên đại học.', '2025-07-01T08:00:00', '2025-07-01T08:00:00'),

('pub008', 'usr_gv06', N'Vietnamese Sentiment Analysis using PhoBERT and Large Language Models', 'JOURNAL', 'INTERNATIONAL',
  'Journal of Natural Language Processing', 2025, N'Vũ Thị Hương, Nguyễn Văn An', '10.1007/JNLP.2025.004567',
  N'Phân tích cảm xúc tiếng Việt sử dụng PhoBERT kết hợp với kỹ thuật fine-tuning LLM.', '2025-10-01T08:00:00', '2025-10-01T08:00:00'),

('pub009', 'usr_gv07', N'AI-Assisted Dermatological Diagnosis: A Systematic Review', 'JOURNAL', 'INTERNATIONAL',
  'Journal of Medical Internet Research', 2025, N'Đoàn Văn Thành, Lê Minh Phương', '10.2196/jmir.2025.008901',
  N'Tổng quan hệ thống về ứng dụng AI trong chẩn đoán bệnh da liễu.', '2025-05-01T08:00:00', '2025-05-01T08:00:00'),

('pub010', 'usr_gv01', N'Sách: Nhập môn Trí tuệ Nhân tạo và Ứng dụng', 'BOOK', 'DOMESTIC',
  N'NXB Đại học Quốc gia TP.HCM', 2024, N'Nguyễn Văn An', NULL,
  N'Giáo trình nhập môn AI dành cho sinh viên đại học ngành CNTT.', '2024-03-01T08:00:00', '2024-03-01T08:00:00');
GO

-- =====================================================
-- 10. NOTIFICATION (Thông báo)
-- =====================================================
INSERT INTO [Notification] ([id], [userId], [title], [message], [type], [read], [createdAt]) VALUES
('noti001', 'usr_sv01', N'Đăng ký NCKH thành công', N'Đăng ký tham gia nghiên cứu khoa học của bạn đã được phê duyệt. Chúc bạn nghiên cứu thành công!', 'SUCCESS', 1, '2025-09-05T10:00:00'),
('noti002', 'usr_sv02', N'Đăng ký NCKH thành công', N'Đăng ký tham gia nghiên cứu khoa học của bạn đã được phê duyệt.', 'SUCCESS', 1, '2025-09-05T10:00:00'),
('noti003', 'usr_gv01', N'Đề tài mới cần phản biện', N'Bạn được mời phản biện đề tài "Xây dựng hệ thống quản lý thư viện số dựa trên công nghệ Blockchain". Vui lòng xem xét và đánh giá.', 'INFO', 1, '2025-10-10T08:00:00'),
('noti004', 'usr_sv03', N'Kết quả phản biện đề tài', N'Đề tài "Thiết kế hệ thống nhận diện khuôn mặt sử dụng Deep Learning" cần chỉnh sửa theo góp ý của phản biện.', 'WARNING', 0, '2026-01-10T10:00:00'),
('noti005', 'usr_gv04', N'Đề tài hoàn thành', N'Đề tài "Nghiên cứu ảnh hưởng của chuyển đổi số đến hiệu quả hoạt động doanh nghiệp SME" đã được nghiệm thu thành công.', 'SUCCESS', 1, '2026-02-28T10:00:00'),
('noti006', 'usr_sv07', N'Đăng ký NCKH bị từ chối', N'Đăng ký tham gia NCKH của bạn đã bị từ chối. Vui lòng liên hệ phòng QLKH để biết thêm chi tiết.', 'ERROR', 0, '2025-09-18T10:00:00'),
('noti007', 'usr_admin01', N'Báo cáo tháng 2/2026', N'Có 2 đề tài mới đề xuất và 1 đề tài hoàn thành trong tháng 2. Xem báo cáo chi tiết tại Dashboard.', 'INFO', 0, '2026-03-01T08:00:00'),
('noti008', 'usr_gv06', N'Thành viên mới tham gia đề tài', N'Sinh viên Nguyễn Thị Mai và Huỳnh Ngọc Trâm đã tham gia đề tài "Xây dựng Chatbot tư vấn tuyển sinh".', 'INFO', 1, '2025-11-10T09:00:00'),
('noti009', 'usr_sv05', N'Đăng ký NCKH đang chờ duyệt', N'Đăng ký tham gia NCKH của bạn đang được xem xét. Vui lòng chờ kết quả phê duyệt.', 'INFO', 0, '2025-09-10T08:30:00'),
('noti010', 'usr_gv01', N'Bài báo được chấp nhận', N'Bài báo "A Deep Learning Approach for Malware Detection in IoT Devices" đã được chấp nhận đăng trên IEEE IoT Journal.', 'SUCCESS', 1, '2025-05-15T10:00:00'),
('noti011', 'usr_sv08', N'Đăng ký NCKH đang chờ duyệt', N'Đăng ký tham gia NCKH của bạn đang được xem xét.', 'INFO', 0, '2025-10-01T08:30:00'),
('noti012', 'usr_gv02', N'Nhắc nhở phản biện đề tài', N'Bạn có 1 đề tài chưa hoàn thành phản biện. Vui lòng hoàn thành trước ngày 15/02/2026.', 'WARNING', 0, '2026-02-10T08:00:00');
GO

PRINT N'✅ Đã chèn dữ liệu mẫu thành công cho hệ thống QLKH-TDMU!';
PRINT N'📊 Thống kê:';
PRINT N'   - 8 Khoa/Phòng ban';
PRINT N'   - 17 Người dùng (2 Admin, 7 Giảng viên, 8 Sinh viên)';
PRINT N'   - 6 Chương trình đào tạo';
PRINT N'   - 8 Đăng ký NCKH sinh viên';
PRINT N'   - 10 Đề tài nghiên cứu';
PRINT N'   - 17 Thành viên đề tài';
PRINT N'   - 10 Phản biện/Đánh giá';
PRINT N'   - 7 Hồ sơ khoa học giảng viên';
PRINT N'   - 10 Công bố khoa học';
PRINT N'   - 12 Thông báo';
GO
