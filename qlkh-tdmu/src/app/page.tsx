'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function HomePage() {
  const { data: session } = useSession();

  return (
    <div className="landing-page">
      <style jsx>{`
        .landing-page {
          min-height: 100vh;
          position: relative;
          overflow: hidden;
        }
        .landing-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
        }
        .landing-bg::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(ellipse at 30% 20%, rgba(37, 99, 235, 0.10) 0%, transparent 50%),
                      radial-gradient(ellipse at 70% 80%, rgba(14, 165, 233, 0.07) 0%, transparent 50%),
                      radial-gradient(ellipse at 50% 50%, rgba(20, 184, 166, 0.05) 0%, transparent 50%);
          animation: bgFloat 20s ease-in-out infinite;
        }
        @keyframes bgFloat {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -20px) rotate(1deg); }
          66% { transform: translate(-20px, 15px) rotate(-1deg); }
        }
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.3;
          animation: orbFloat 15s ease-in-out infinite;
        }
        .orb-1 {
          width: 500px; height: 500px;
          background: #2563eb;
          top: -200px; right: -100px;
        }
        .orb-2 {
          width: 400px; height: 400px;
          background: #0ea5e9;
          bottom: -150px; left: -100px;
          animation-delay: -5s;
        }
        .orb-3 {
          width: 300px; height: 300px;
          background: #3b82f6;
          top: 50%; left: 50%;
          animation-delay: -10s;
        }
        @keyframes orbFloat {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-40px) scale(1.1); }
        }

        .nav {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 60px;
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          color: var(--text-primary);
        }
        .nav-logo-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: var(--accent-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: 800;
          color: white;
        }
        .nav-logo-text {
          font-size: 20px;
          font-weight: 700;
        }
        .nav-logo-text span {
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .nav-links {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .hero {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 100px 20px 60px;
          max-width: 900px;
          margin: 0 auto;
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 20px;
          border-radius: 30px;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          color: var(--accent-primary-hover);
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 30px;
          animation: fadeIn 0.6s;
        }
        .hero h1 {
          font-size: 56px;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 20px;
          animation: slideUp 0.8s;
        }
        .hero h1 .gradient {
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero p {
          font-size: 18px;
          color: var(--text-secondary);
          line-height: 1.7;
          max-width: 700px;
          margin-bottom: 40px;
          animation: slideUp 1s;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          animation: slideUp 1.2s;
        }

        /* ===== Animated SVG Atom ===== */
        .atom-svg {
          width: 340px; height: 340px; display: block; margin: 0 auto;
          filter: drop-shadow(0 0 20px rgba(37,99,235,0.2));
        }
        .atom-core { animation: pulseCore 3s ease-in-out infinite; }
        .atom-glow { animation: pulseGlow 3s ease-in-out infinite; }
        .orbit { transform-origin: 200px 200px; }
        .orbit-1 { animation: spin 8s linear infinite; }
        .orbit-2 { animation: spin 12s linear infinite reverse; }
        .orbit-3 { animation: spin 16s linear infinite; }
        .orbit-1 ellipse { transform: rotate(60deg); transform-origin: center; }
        .orbit-2 ellipse { transform: rotate(120deg); transform-origin: center; }
        .orbit-3 ellipse { transform: rotate(180deg); transform-origin: center; }
        
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes pulseCore { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); filter: brightness(1.2); } }
        @keyframes pulseGlow { 0%, 100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.3); opacity: 1; } }
        @keyframes scaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }

        .stats-banner {
          position: relative;
          z-index: 10;
          display: flex;
          justify-content: center;
          gap: 60px;
          padding: 40px 20px;
          margin: 0 auto;
          max-width: 900px;
          animation: slideUp 1.4s;
        }
        .stat-item {
          text-align: center;
        }
        .stat-item .stat-number {
          font-size: 36px;
          font-weight: 800;
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .stat-item .stat-label {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .features {
          position: relative;
          z-index: 10;
          max-width: 1200px;
          margin: 40px auto 80px;
          padding: 0 40px;
        }
        .features-title {
          text-align: center;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: var(--text-muted);
          margin-bottom: 40px;
        }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 20px;
        }
        .feature-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 28px;
          transition: var(--transition);
          cursor: default;
        }
        .feature-card:hover {
          border-color: rgba(59, 130, 246, 0.3);
          transform: translateY(-4px);
          box-shadow: var(--shadow-glow);
        }
        .feature-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          margin-bottom: 16px;
        }
        .feature-card h3 {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 8px;
        }
        .feature-card p {
          font-size: 14px;
          color: var(--text-muted);
          line-height: 1.6;
        }

        .footer {
          position: relative;
          z-index: 10;
          text-align: center;
          padding: 30px;
          border-top: 1px solid var(--border-color);
          color: var(--text-muted);
          font-size: 13px;
        }

        .journals {
          position: relative;
          z-index: 10;
          max-width: 1200px;
          margin: 20px auto 60px;
          padding: 0 40px;
        }
        .journals-title {
          text-align: center;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 2px;
          color: var(--text-muted);
          margin-bottom: 32px;
        }
        .journals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 20px;
        }
        .journal-card {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 24px 28px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          text-decoration: none;
          color: inherit;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .journal-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: var(--accent-gradient);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .journal-card:hover {
          border-color: rgba(59, 130, 246, 0.3);
          transform: translateY(-4px);
          box-shadow: var(--shadow-glow);
        }
        .journal-card:hover::before {
          opacity: 1;
        }
        .journal-icon {
          width: 52px;
          height: 52px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          flex-shrink: 0;
        }
        .journal-card h3 {
          font-size: 15px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .journal-card p {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.5;
          margin: 0;
        }
        .journal-card .journal-url {
          font-size: 11px;
          color: var(--accent-primary);
          margin-top: 4px;
          opacity: 0.8;
        }
        .journal-arrow {
          margin-left: auto;
          color: var(--text-muted);
          font-size: 18px;
          transition: transform 0.3s;
          flex-shrink: 0;
        }
        .journal-card:hover .journal-arrow {
          transform: translateX(4px);
          color: var(--accent-primary);
        }

        @media (max-width: 768px) {
          .nav { padding: 16px 20px; }
          .hero { padding: 60px 20px 40px; }
          .hero h1 { font-size: 32px; }
          .hero p { font-size: 15px; }
          .hero-actions { flex-direction: column; width: 100%; }
          .hero-actions .btn { width: 100%; justify-content: center; }
          .features { padding: 0 20px; }
          .journals { padding: 0 20px; }
          .journals-grid { grid-template-columns: 1fr; }
          .stats-banner { gap: 24px; flex-wrap: wrap; }
          .stat-item .stat-number { font-size: 28px; }
        }
      `}</style>

      <div className="landing-bg">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      <nav className="nav">
        <Link href="/" className="nav-logo">
          <img src="/logo-tdmu.png" alt="TDMU Logo" className="nav-logo-icon" style={{ objectFit: 'contain', background: 'transparent' }} />
          <div className="nav-logo-text">
            <span>Quản lý Khoa học</span> TDMU
          </div>
        </Link>
        <div className="nav-links">
          <Link href="/register" className="btn btn-secondary">
            📝 Sinh viên Đăng ký
          </Link>
          {session ? (
            <Link href="/dashboard" className="btn btn-primary">
              📊 Bảng điều khiển
            </Link>
          ) : (
            <Link href="/login" className="btn btn-primary">
              🔐 Đăng nhập
            </Link>
          )}
        </div>
      </nav>

      <section className="hero">
        <div className="hero-badge">
          🏛️ Trường Đại học Thủ Dầu Một
        </div>
        <h1>
          Hệ thống Quản lý<br />
          <span className="gradient">Khoa học & Công nghệ</span>
        </h1>
        <p>
          Nền tảng quản lý toàn diện các hoạt động nghiên cứu khoa học — 
          đăng ký đề tài, xét duyệt, theo dõi tiến độ, kê khai công trình 
          và quản lý lý lịch khoa học dành cho giảng viên và sinh viên.
        </p>
        <div className="hero-actions">
          <Link href="/register" className="btn btn-primary btn-lg">
            📝 Đăng ký Nghiên cứu Khoa học
          </Link>
          <Link href="/login" className="btn btn-secondary btn-lg">
            🔐 Đăng nhập hệ thống
          </Link>
        </div>

        {/* === Animated Science Atom SVG === */}
        <div className="hero-animated-illustration" style={{ marginTop: '50px', animation: 'scaleIn 1s ease-out 0.8s both' }}>
          <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className="atom-svg">
            <defs>
              <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(37, 99, 235, 0.3)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <linearGradient id="orb-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#0ea5e9" />
              </linearGradient>
            </defs>
            <circle cx="200" cy="200" r="28" fill="url(#orb-gradient)" className="atom-core" />
            <circle cx="200" cy="200" r="110" fill="url(#glow)" className="atom-glow" />
            
            <g className="orbit orbit-1">
              <ellipse cx="200" cy="200" rx="140" ry="40" fill="none" stroke="rgba(37, 99, 235, 0.4)" strokeWidth="2" strokeDasharray="4 6" />
              <circle cx="60" cy="200" r="6" fill="#3b82f6" style={{ filter: 'drop-shadow(0 0 6px #3b82f6)' }} />
            </g>
            <g className="orbit orbit-2">
              <ellipse cx="200" cy="200" rx="140" ry="40" fill="none" stroke="rgba(14, 165, 233, 0.4)" strokeWidth="2" strokeDasharray="4 6" />
              <circle cx="340" cy="200" r="5" fill="#0ea5e9" style={{ filter: 'drop-shadow(0 0 6px #0ea5e9)' }} />
            </g>
            <g className="orbit orbit-3">
              <ellipse cx="200" cy="200" rx="140" ry="40" fill="none" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="2" strokeDasharray="4 6" />
              <circle cx="200" cy="340" r="7" fill="#60a5fa" style={{ filter: 'drop-shadow(0 0 6px #60a5fa)' }} />
            </g>
          </svg>
        </div>
      </section>

      <div className="stats-banner">
        <div className="stat-item animate-scale-in">
          <div className="stat-number">500+</div>
          <div className="stat-label">Đề tài nghiên cứu</div>
        </div>
        <div className="stat-item animate-scale-in">
          <div className="stat-number">200+</div>
          <div className="stat-label">Giảng viên hướng dẫn</div>
        </div>
        <div className="stat-item animate-scale-in">
          <div className="stat-number">1000+</div>
          <div className="stat-label">Sinh viên tham gia</div>
        </div>
        <div className="stat-item animate-scale-in">
          <div className="stat-number">50+</div>
          <div className="stat-label">Công trình xuất bản</div>
        </div>
      </div>

      <section className="features">
        <div className="features-title">Tính năng chính</div>
        <div className="features-grid">
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>📋</div>
            <h3>Quản lý Đề tài Nghiên cứu Khoa học</h3>
            <p>Đăng ký, theo dõi và quản lý đề tài nghiên cứu khoa học từ giai đoạn đề xuất đến nghiệm thu.</p>
          </div>
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>✅</div>
            <h3>Xét duyệt và Phản biện</h3>
            <p>Quy trình xét duyệt đề tài chuyên nghiệp với đánh giá, nhận xét và phê duyệt trực tuyến.</p>
          </div>
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>👤</div>
            <h3>Lý lịch Khoa học</h3>
            <p>Quản lý hồ sơ khoa học cá nhân, quá trình đào tạo và lĩnh vực nghiên cứu.</p>
          </div>
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>📊</div>
            <h3>Kê khai Khoa học và Công nghệ</h3>
            <p>Kê khai bài báo, sách, phát minh và các hoạt động khoa học công nghệ.</p>
          </div>
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(14, 165, 233, 0.15)', color: '#38bdf8' }}>🎓</div>
            <h3>Đăng ký Nghiên cứu Khoa học Sinh viên</h3>
            <p>Sinh viên đăng ký tham gia nghiên cứu khoa học trực tuyến, nhanh chóng.</p>
          </div>
          <div className="feature-card outline-glass-item animate-fade-up">
            <div className="feature-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>🏢</div>
            <h3>Quản lý Đơn vị</h3>
            <p>Quản lý khoa, viện, ban và chương trình đào tạo trong hệ thống.</p>
          </div>
        </div>
      </section>

      <section className="journals">
        <div className="journals-title">📰 Tạp chí Khoa học</div>
        <div className="journals-grid">
          <a href="https://vjst.vn/" target="_blank" rel="noopener noreferrer" className="journal-card outline-glass-item animate-fade-up">
            <div className="journal-icon" style={{ background: 'rgba(14, 165, 233, 0.12)', color: '#0ea5e9' }}>📰</div>
            <div>
              <h3>Vietnam Journal of Science and Technology</h3>
              <p>Tạp chí Khoa học và Công nghệ Việt Nam — VJST. Cổng thông tin khoa học công nghệ quốc gia.</p>
              <div className="journal-url">vjst.vn →</div>
            </div>
            <span className="journal-arrow">›</span>
          </a>
          <a href="https://vista.gov.vn/" target="_blank" rel="noopener noreferrer" className="journal-card">
            <div className="journal-icon" style={{ background: 'rgba(20, 184, 166, 0.12)', color: '#14b8a6' }}>🏛️</div>
            <div>
              <h3>VISTA — Viện Thông tin Khoa học</h3>
              <p>Cục Thông tin Khoa học và Công nghệ Quốc gia — Bộ Khoa học và Công nghệ Việt Nam.</p>
              <div className="journal-url">vista.gov.vn →</div>
            </div>
            <span className="journal-arrow">›</span>
          </a>
        </div>
      </section>

      <section className="journals">
        <div className="journals-title">🔬 Công cụ Nghiên cứu</div>
        <div className="journals-grid">
          <a href="https://notebooklm.google.com/" target="_blank" rel="noopener noreferrer" className="journal-card">
            <div className="journal-icon" style={{ background: 'rgba(251, 191, 36, 0.12)', color: '#fbbf24' }}>🤖</div>
            <div>
              <h3>NotebookLM — Google AI</h3>
              <p>Công cụ nghiên cứu AI của Google — Tóm tắt, phân tích tài liệu và tạo ghi chú thông minh từ nguồn tài liệu.</p>
              <div className="journal-url">notebooklm.google.com →</div>
            </div>
            <span className="journal-arrow">›</span>
          </a>
          <a href="https://bohrium.dp.tech/" target="_blank" rel="noopener noreferrer" className="journal-card">
            <div className="journal-icon" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#818cf8' }}>⚛️</div>
            <div>
              <h3>Bohrium — Scientific Computing</h3>
              <p>Nền tảng tính toán khoa học đám mây — Hỗ trợ mô phỏng, tính toán vật liệu và nghiên cứu AI cho khoa học.</p>
              <div className="journal-url">bohrium.dp.tech →</div>
            </div>
            <span className="journal-arrow">›</span>
          </a>
        </div>
      </section>

      <footer className="footer">
        © 2026 Quản lý Khoa học TDMU — Hệ thống Quản lý Khoa học và Công nghệ · Trường Đại học Thủ Dầu Một
      </footer>
    </div>
  );
}
