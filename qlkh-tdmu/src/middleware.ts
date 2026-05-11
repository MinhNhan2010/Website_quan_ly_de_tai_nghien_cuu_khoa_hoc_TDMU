import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl;

      // Public routes (không cần đăng nhập)
      if (
        pathname === '/login' ||
        pathname === '/register' ||
        pathname.startsWith('/api/auth') ||
        pathname.startsWith('/api/register') ||
        pathname.startsWith('/api/departments/public')
      ) {
        return true;
      }

      // Tất cả các route khác yêu cầu đăng nhập
      return !!token;
    },
  },
});

export const config = {
  matcher: ['/', '/dashboard/:path*'],
};
