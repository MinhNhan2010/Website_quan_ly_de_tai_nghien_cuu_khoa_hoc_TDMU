'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="login-page">
      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          position: relative;
          overflow: hidden;
        }
        .login-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
        }
        .login-bg::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -30%;
          width: 160%;
          height: 160%;
          background: radial-gradient(ellipse at 40% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 60%),
                      radial-gradient(ellipse at 70% 70%, rgba(139, 92, 246, 0.1) 0%, transparent 60%);
        }
        .login-card {
          position: relative;
          z-index: 10;
          width: 100%;
          max-width: 440px;
          background: var(--bg-card);
          backdrop-filter: blur(30px);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 48px 40px;
          animation: slideUp 0.5s;
        }
        .login-header {
          text-align: center;
          margin-bottom: 36px;
        }
        .login-icon {
          width: 64px;
          height: 64px;
          border-radius: 18px;
          background: var(--accent-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
          margin: 0 auto 20px;
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.3);
        }
        .login-header h1 {
          font-size: 26px;
          font-weight: 700;
          margin-bottom: 8px;
        }
        .login-header p {
          color: var(--text-muted);
          font-size: 14px;
        }
        .login-error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-sm);
          padding: 12px 16px;
          color: #f87171;
          font-size: 13px;
          margin-bottom: 20px;
          animation: slideUp 0.3s;
        }
        .login-form .form-group {
          margin-bottom: 20px;
        }
        .login-submit {
          width: 100%;
          padding: 13px;
          background: var(--accent-gradient);
          border: none;
          border-radius: var(--radius-sm);
          color: white;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          margin-top: 8px;
          font-family: inherit;
        }
        .login-submit:hover:not(:disabled) {
          box-shadow: 0 8px 30px rgba(99, 102, 241, 0.4);
          transform: translateY(-1px);
        }
        .login-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .login-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 14px;
          color: var(--text-muted);
        }
        .login-footer a {
          color: var(--accent-primary-hover);
          text-decoration: none;
          font-weight: 500;
        }
        .login-footer a:hover {
          text-decoration: underline;
        }
        .demo-info {
          margin-top: 24px;
          padding: 16px;
          background: rgba(59, 130, 246, 0.08);
          border: 1px solid rgba(59, 130, 246, 0.15);
          border-radius: var(--radius-sm);
          font-size: 12px;
          color: var(--text-secondary);
          line-height: 1.6;
        }
        .demo-info strong { color: var(--text-primary); }

        @media (max-width: 480px) {
          .login-card { padding: 32px 24px; }
        }
      `}</style>

      <div className="login-bg"></div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🔐</div>
          <h1>Đăng nhập</h1>
          <p>Hệ thống Quản lý KH&CN — TDMU</p>
        </div>

        {error && <div className="login-error">⚠️ {error}</div>}

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="email@tdmu.edu.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mật khẩu</label>
            <input
              type="password"
              className="form-control"
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? '⏳ Đang đăng nhập...' : '🚀 Đăng nhập'}
          </button>
        </form>

        <div className="login-footer">
          <Link href="/">← Quay về trang chủ</Link>
        </div>

        <div className="demo-info">
          <strong>Tài khoản demo:</strong><br />
          Admin: <strong>admin@tdmu.edu.vn</strong> / <strong>admin123</strong><br />
          Giảng viên: <strong>gv@tdmu.edu.vn</strong> / <strong>gv123</strong><br />
          Sinh viên: <strong>sv@student.tdmu.edu.vn</strong> / <strong>sv123</strong>
        </div>
      </div>
    </div>
  );
}
