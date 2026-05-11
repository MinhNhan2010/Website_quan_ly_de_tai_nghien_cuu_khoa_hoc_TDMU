<p align="center">
  <img src="public/logo-tdmu.png" alt="TDMU Logo" width="120" />
</p>

<h1 align="center">🔬 Hệ thống Quản lý Đề tài Nghiên cứu Khoa học</h1>

<p align="center">
  <strong>Trường Đại học Thủ Dầu Một (TDMU)</strong>
</p>

<p align="center">
  Nền tảng quản lý toàn diện các hoạt động nghiên cứu khoa học — đăng ký đề tài, xét duyệt, theo dõi tiến độ, kê khai công trình và quản lý lý lịch khoa học dành cho giảng viên và sinh viên.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite" alt="SQLite" />
  <img src="https://img.shields.io/badge/NextAuth-4-purple" alt="NextAuth" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License" />
</p>

---

## 📋 Mục lục

- [Tổng quan](#-tổng-quan)
- [Tính năng chính](#-tính-năng-chính)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Cài đặt & Chạy](#-cài-đặt--chạy)
- [Tài khoản mặc định](#-tài-khoản-mặc-định)
- [API Endpoints](#-api-endpoints)
- [Cơ sở dữ liệu](#-cơ-sở-dữ-liệu)
- [Ảnh chụp màn hình](#-ảnh-chụp-màn-hình)
- [Đóng góp](#-đóng-góp)
- [Giấy phép](#-giấy-phép)

---

## 🎯 Tổng quan

**QLKH-TDMU** là hệ thống quản lý nghiên cứu khoa học được xây dựng cho Trường Đại học Thủ Dầu Một. Hệ thống hỗ trợ toàn bộ quy trình từ đề xuất, xét duyệt, thực hiện đến nghiệm thu đề tài nghiên cứu khoa học, phục vụ cho 3 nhóm người dùng:

| Vai trò | Mô tả |
|---------|-------|
| 🔴 **Admin** | Quản trị viên — quản lý toàn bộ hệ thống, duyệt đề tài, quản lý người dùng và đơn vị |
| 🔵 **Lecturer** (Giảng viên) | Tạo đề tài, hướng dẫn sinh viên, xét duyệt/phản biện, kê khai công trình |
| 🟢 **Student** (Sinh viên) | Đăng ký tham gia nghiên cứu, theo dõi đề tài, nộp tài liệu |

---

## ✨ Tính năng chính

### 📋 Quản lý Đề tài Nghiên cứu
- Tạo, sửa, xóa đề tài NCKH
- Quy trình trạng thái: **Đề xuất → Xét duyệt → Đang thực hiện → Hoàn thành**
- Tìm kiếm & lọc đề tài theo trạng thái, năm, khoa/viện, từ khóa
- Xem chi tiết đề tài với thông tin thành viên, phản biện, bình luận
- Xuất danh sách đề tài ra **Excel** và **PDF**
- Hỗ trợ QR Code cho từng đề tài

### ✅ Xét duyệt & Phản biện
- Giảng viên và Admin xét duyệt đề tài trực tuyến
- Chấm điểm, nhận xét, và phê duyệt/từ chối
- Theo dõi lịch sử đánh giá

### 🎓 Đăng ký NCKH Sinh viên
- Sinh viên đăng ký tham gia nghiên cứu trực tuyến
- Admin duyệt đơn đăng ký sinh viên
- Quản lý thông tin MSSV, lớp, ngành học

### 👤 Lý lịch Khoa học
- Quản lý hồ sơ khoa học cá nhân giảng viên
- Quá trình đào tạo, kinh nghiệm, lĩnh vực nghiên cứu
- Học vị: TS, ThS, CN, PGS, GS

### 📊 Kê khai Công trình KH&CN
- Kê khai bài báo, sách, phát minh, sáng chế
- Phân loại: Tạp chí, Hội nghị, Sách, Bằng sáng chế
- Phạm vi: Quốc tế, Trong nước

### 💬 Hệ thống Chat
- Nhắn tin trực tiếp giữa người dùng
- Tra cứu bài báo khoa học từ Crossref, OpenAlex, Semantic Scholar, ScienceDirect
- Bot hỗ trợ tìm kiếm tài liệu nghiên cứu

### 📊 Dashboard & Thống kê
- Biểu đồ phân bổ đề tài theo trạng thái (Pie Chart)
- Thống kê đề tài theo đơn vị (Bar Chart)
- Xu hướng NCKH theo năm (Area Chart)
- Bảng xếp hạng vinh danh

### 🏢 Quản lý Đơn vị
- Quản lý Khoa, Viện, Ban, Trung tâm
- Quản lý chương trình đào tạo

### 📂 Quản lý Tài liệu
- Upload file DOCX, PPTX
- Duyệt tài liệu với phản hồi
- Quản lý trạng thái: Chờ duyệt, Đã duyệt, Từ chối

### 🔐 Xác thực & Phân quyền
- Đăng nhập/đăng ký với NextAuth.js
- Phân quyền theo vai trò (RBAC)
- Bảo mật mật khẩu với bcrypt

### 🌓 Giao diện
- Dark mode / Light mode
- Điều chỉnh cỡ chữ (tăng/giảm)
- Responsive trên mọi thiết bị
- Glassmorphism UI hiện đại

---

## 🛠 Công nghệ sử dụng

| Lớp | Công nghệ |
|-----|-----------|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| **Frontend** | [React 19](https://react.dev/), TypeScript 5 |
| **Styling** | Vanilla CSS, CSS Variables, Glassmorphism |
| **Auth** | [NextAuth.js 4](https://next-auth.js.org/) (Credentials Provider) |
| **ORM** | [Prisma 5](https://www.prisma.io/) |
| **Database** | SQLite (dev) — dễ dàng chuyển sang PostgreSQL/MySQL |
| **Charts** | [Recharts](https://recharts.org/) (PieChart, BarChart, AreaChart) |
| **Export** | [xlsx](https://sheetjs.com/) (Excel), [jsPDF](https://github.com/parallax/jsPDF) + [AutoTable](https://github.com/simonbengtsson/jsPDF-AutoTable) (PDF) |
| **Security** | [bcryptjs](https://www.npmjs.com/package/bcryptjs), Security Headers |

---

## 🏗 Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────┐
│                    Client (Browser)                  │
│          React 19 + Next.js 16 App Router            │
├─────────────────────────────────────────────────────┤
│                   Next.js API Routes                 │
│        /api/auth, /api/topics, /api/users, ...       │
├─────────────────────────────────────────────────────┤
│                    Prisma ORM                        │
│              Schema → Generated Client               │
├─────────────────────────────────────────────────────┤
│                   SQLite Database                     │
│                     dev.db                            │
└─────────────────────────────────────────────────────┘
```

---

## 📁 Cấu trúc thư mục

```
qlkh-tdmu/
├── prisma/
│   ├── schema.prisma          # Định nghĩa database schema
│   ├── seed.ts                # Seed data mẫu
│   ├── seed-sqlserver.sql     # SQL Server seed script
│   └── migrations/            # Database migrations
├── public/
│   ├── logo-tdmu.png          # Logo TDMU
│   └── uploads/               # Thư mục lưu file upload
├── src/
│   ├── app/
│   │   ├── page.tsx           # Trang chủ (Landing Page)
│   │   ├── layout.tsx         # Root layout
│   │   ├── globals.css        # Global styles & Design System
│   │   ├── login/             # Trang đăng nhập
│   │   ├── register/          # Trang đăng ký sinh viên
│   │   ├── dashboard/
│   │   │   ├── page.tsx           # Dashboard tổng quan
│   │   │   ├── topics/            # Quản lý đề tài NCKH
│   │   │   ├── reviews/           # Xét duyệt & phản biện
│   │   │   ├── publications/      # Công trình KH&CN
│   │   │   ├── profile/           # Lý lịch khoa học
│   │   │   ├── uploads/           # Quản lý tài liệu
│   │   │   ├── departments/       # Quản lý đơn vị
│   │   │   ├── users/             # Quản lý tài khoản
│   │   │   ├── leaderboard/       # Bảng vinh danh
│   │   │   ├── topic-registration/# Đăng ký đề tài (SV)
│   │   │   └── approve-topics/    # Duyệt ĐK sinh viên
│   │   └── api/
│   │       ├── auth/              # NextAuth API
│   │       ├── topics/            # CRUD đề tài
│   │       ├── reviews/           # CRUD phản biện
│   │       ├── publications/      # CRUD công trình
│   │       ├── departments/       # CRUD đơn vị
│   │       ├── users/             # CRUD người dùng
│   │       ├── messages/          # API tin nhắn
│   │       ├── papers/            # Tra cứu bài báo
│   │       ├── uploads/           # API upload file
│   │       ├── comments/          # API bình luận
│   │       ├── leaderboard/       # API bảng xếp hạng
│   │       └── dashboard/         # API thống kê
│   ├── components/
│   │   ├── Sidebar.tsx            # Thanh điều hướng
│   │   ├── ChatBox.tsx            # Hệ thống chat & bot
│   │   ├── DashboardCharts.tsx    # Biểu đồ thống kê
│   │   ├── CommentSection.tsx     # Hệ thống bình luận
│   │   ├── CitationModal.tsx      # Modal trích dẫn
│   │   ├── TopicQRCode.tsx        # Tạo QR Code đề tài
│   │   ├── ThemeProvider.tsx      # Dark/Light mode
│   │   └── Providers.tsx          # Session provider
│   └── lib/
│       ├── prisma.ts              # Prisma client singleton
│       └── utils.ts               # Utility functions
├── next.config.ts                 # Cấu hình Next.js + Security
├── package.json
├── tsconfig.json
└── .gitignore
```

---

## 🚀 Cài đặt & Chạy

### Yêu cầu
- **Node.js** >= 18.x
- **npm** >= 9.x (hoặc yarn/pnpm)

### Bước 1: Clone repository

```bash
git clone https://github.com/MinhNhan2010/Website_quan_ly_de_tai_nghien_cuu_khoa_hoc_TDMU.git
cd Website_quan_ly_de_tai_nghien_cuu_khoa_hoc_TDMU/qlkh-tdmu
```

### Bước 2: Cài đặt dependencies

```bash
npm install
```

### Bước 3: Cấu hình môi trường

Tạo file `.env` tại thư mục gốc:

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
```

### Bước 4: Khởi tạo database

```bash
# Tạo database và chạy migration
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate

# (Tùy chọn) Seed dữ liệu mẫu
npx ts-node prisma/seed.ts
```

### Bước 5: Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt tại **http://localhost:3000** 🎉

### Build production

```bash
npm run build
npm start
```

---

## 🔑 Tài khoản mặc định

Sau khi seed database, bạn có thể đăng nhập với các tài khoản sau:

| Vai trò | Email | Mật khẩu |
|---------|-------|-----------|
| 🔴 Admin | `admin@tdmu.edu.vn` | `123456` |
| 🔵 Giảng viên | `gv01@tdmu.edu.vn` | `123456` |
| 🟢 Sinh viên | `sv01@tdmu.edu.vn` | `123456` |

> ⚠️ **Lưu ý:** Vui lòng thay đổi mật khẩu mặc định khi triển khai thực tế.

---

## 📡 API Endpoints

### Xác thực
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/api/auth/[...nextauth]` | NextAuth.js authentication |
| POST | `/api/register` | Đăng ký tài khoản mới |

### Đề tài NCKH
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/topics` | Danh sách đề tài (hỗ trợ filter) |
| POST | `/api/topics` | Tạo đề tài mới |
| GET | `/api/topics/[id]` | Chi tiết đề tài |
| PUT | `/api/topics/[id]` | Cập nhật đề tài |
| DELETE | `/api/topics/[id]` | Xóa đề tài |

### Xét duyệt
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/reviews` | Danh sách phản biện |
| POST | `/api/reviews` | Tạo phản biện mới |

### Người dùng
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/users` | Danh sách người dùng |
| PUT | `/api/users/[id]` | Cập nhật thông tin |
| DELETE | `/api/users/[id]` | Xóa người dùng |

### Công trình khoa học
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/publications` | Danh sách công trình |
| POST | `/api/publications` | Kê khai công trình mới |

### Khác
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/dashboard` | Thống kê dashboard |
| GET | `/api/departments` | Danh sách đơn vị |
| GET | `/api/leaderboard` | Bảng xếp hạng |
| GET | `/api/messages/[userId]` | Tin nhắn |
| POST | `/api/uploads` | Upload tài liệu |
| GET | `/api/papers` | Tra cứu bài báo khoa học |

---

## 🗄 Cơ sở dữ liệu

### Sơ đồ ERD (Entity Relationship)

```mermaid
erDiagram
    User ||--o{ ResearchTopic : owns
    User ||--o{ ResearchTopic : advises
    User ||--o{ TopicMember : joins
    User ||--o{ Review : reviews
    User ||--|| ScientificProfile : has
    User ||--o{ Publication : publishes
    User ||--o{ Notification : receives
    User ||--o{ Message : sends
    User ||--o{ Message : receives
    User ||--o{ FileUpload : uploads
    User ||--o{ Comment : writes
    User }o--|| Department : belongs_to
    User ||--o{ StudentRegistration : registers

    Department ||--o{ Program : has
    Department ||--o{ ResearchTopic : contains

    Program ||--o{ StudentRegistration : enrolled

    ResearchTopic ||--o{ TopicMember : has_members
    ResearchTopic ||--o{ Review : has_reviews
    ResearchTopic ||--o{ Comment : has_comments

    Comment ||--o{ Comment : replies
```

### Các bảng chính

| Bảng | Mô tả |
|------|-------|
| `User` | Người dùng (Admin, Giảng viên, Sinh viên) |
| `Department` | Đơn vị (Khoa, Viện, Ban, Trung tâm) |
| `Program` | Chương trình đào tạo |
| `ResearchTopic` | Đề tài nghiên cứu khoa học |
| `TopicMember` | Thành viên đề tài |
| `Review` | Phản biện / Xét duyệt |
| `ScientificProfile` | Lý lịch khoa học |
| `Publication` | Công trình KH&CN |
| `Notification` | Thông báo hệ thống |
| `Message` | Tin nhắn |
| `FileUpload` | Tài liệu upload |
| `Comment` | Bình luận (hỗ trợ reply lồng nhau) |
| `StudentRegistration` | Đăng ký NCKH sinh viên |

---

## 🖼 Ảnh chụp màn hình

> 📸 *Sẽ được cập nhật sau khi triển khai*

### Trang chủ
Giao diện Landing Page với hiệu ứng Glassmorphism, animated SVG atom, và thống kê tổng quan.

### Dashboard
Dashboard tổng quan với biểu đồ Pie Chart, Bar Chart, Area Chart thống kê đề tài NCKH.

### Quản lý Đề tài
Bảng danh sách đề tài với bộ lọc nâng cao, tìm kiếm, và xuất Excel/PDF.

---

## 🤝 Đóng góp

Chúng tôi hoan nghênh mọi đóng góp! Vui lòng:

1. **Fork** repository này
2. Tạo branch mới: `git checkout -b feature/tinh-nang-moi`
3. Commit thay đổi: `git commit -m 'Thêm tính năng mới'`
4. Push lên branch: `git push origin feature/tinh-nang-moi`
5. Tạo **Pull Request**

---

## 👨‍💻 Tác giả

- **Minh Nhân** — Sinh viên Đại học Thủ Dầu Một
- GitHub: [@MinhNhan2010](https://github.com/MinhNhan2010)

---

## 📄 Giấy phép

Dự án này được phân phối dưới giấy phép **MIT License**. Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

---

<p align="center">
  <sub>© 2026 QLKH-TDMU — Hệ thống Quản lý Khoa học và Công nghệ · Trường Đại học Thủ Dầu Một</sub>
</p>
