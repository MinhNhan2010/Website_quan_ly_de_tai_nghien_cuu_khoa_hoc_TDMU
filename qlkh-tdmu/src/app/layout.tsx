import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import ThemeProvider from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'QLKH TDMU - Hệ thống Quản lý Khoa học & Công nghệ',
  description: 'Hệ thống quản lý đề tài nghiên cứu khoa học - Trường Đại học Thủ Dầu Một',
  keywords: 'NCKH, nghiên cứu khoa học, TDMU, quản lý đề tài',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Providers>
          <ThemeProvider>{children}</ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
