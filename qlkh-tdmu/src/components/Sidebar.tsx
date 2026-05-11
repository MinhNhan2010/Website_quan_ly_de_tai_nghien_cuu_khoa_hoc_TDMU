'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { ROLE_MAP } from '@/lib/utils';
import { CSSProperties, ReactNode } from 'react';
import { useTheme } from './ThemeProvider';

/* ──────────── SVG Icon Components ──────────── */
const Icon = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}>
    {children}
  </svg>
);

const icons: Record<string, ReactNode> = {
  dashboard: (
    <Icon>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </Icon>
  ),
  topics: (
    <Icon>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </Icon>
  ),
  reviews: (
    <Icon>
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </Icon>
  ),
  publications: (
    <Icon>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="13" y2="11" />
    </Icon>
  ),
  profile: (
    <Icon>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Icon>
  ),
  departments: (
    <Icon>
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="9" y1="6" x2="9" y2="6.01" />
      <line x1="15" y1="6" x2="15" y2="6.01" />
      <line x1="9" y1="10" x2="9" y2="10.01" />
      <line x1="15" y1="10" x2="15" y2="10.01" />
      <line x1="9" y1="14" x2="9" y2="14.01" />
      <line x1="15" y1="14" x2="15" y2="14.01" />
      <line x1="9" y1="18" x2="15" y2="18" />
    </Icon>
  ),
  users: (
    <Icon>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Icon>
  ),
  upload: (
    <Icon>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </Icon>
  ),
  leaderboard: (
    <Icon>
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 7 7 7 7" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 17 7 17 7" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </Icon>
  ),
  registerTopic: (
    <Icon>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="12" y1="18" x2="12" y2="12" />
      <line x1="9" y1="15" x2="15" y2="15" />
    </Icon>
  ),
  approveTopics: (
    <Icon>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M9 14l2 2 4-4" />
    </Icon>
  ),
  logout: (
    <Icon size={18}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </Icon>
  ),
};

/* ──────────── Menu Configuration ──────────── */
interface MenuItem {
  href: string;
  icon: string;
  label: string;
  roles?: string[];
  section?: string;
}

const menuItems: MenuItem[] = [
  { href: '/dashboard', icon: 'dashboard', label: 'Tổng quan', section: 'general' },
  { href: '/dashboard/topics', icon: 'topics', label: 'Đề tài NCKH', section: 'general' },
  { href: '/dashboard/topic-registration', icon: 'registerTopic', label: 'Đăng ký Đề tài', roles: ['STUDENT'], section: 'general' },
  { href: '/dashboard/publications', icon: 'publications', label: 'Công trình KH&CN', section: 'general' },
  { href: '/dashboard/uploads', icon: 'upload', label: 'Tài liệu Upload', section: 'general' },
  { href: '/dashboard/leaderboard', icon: 'leaderboard', label: 'Vinh danh', section: 'general' },
  { href: '/dashboard/profile', icon: 'profile', label: 'Lý lịch khoa học', roles: ['LECTURER'], section: 'personal' },
  { href: '/dashboard/reviews', icon: 'reviews', label: 'Xét duyệt', roles: ['ADMIN', 'LECTURER'], section: 'manage' },
  { href: '/dashboard/approve-topics', icon: 'approveTopics', label: 'Duyệt ĐK Sinh viên', roles: ['ADMIN'], section: 'manage' },
  { href: '/dashboard/departments', icon: 'departments', label: 'Khoa / Viện', roles: ['ADMIN'], section: 'manage' },
  { href: '/dashboard/users', icon: 'users', label: 'Quản lý tài khoản', roles: ['ADMIN'], section: 'manage' },
];

const sectionLabels: Record<string, string> = {
  general: 'Tổng quan',
  personal: 'Cá nhân',
  manage: 'Quản lý',
};

/* ──────────── Styles ──────────── */
const styles: Record<string, CSSProperties> = {
  sidebar: {
    width: 'var(--sidebar-width)',
    height: '100vh',
    position: 'fixed' as const,
    top: 0,
    left: 0,
    background: 'linear-gradient(180deg, #0c1527 0%, #0f172a 50%, #0b1120 100%)',
    borderRight: '1px solid rgba(148, 163, 184, 0.08)',
    display: 'flex',
    flexDirection: 'column' as const,
    zIndex: 100,
    overflowY: 'auto' as const,
    overflowX: 'hidden' as const,
  },
  header: {
    padding: '24px 20px 20px',
    borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
    color: '#f1f5f9',
  },
  logoIcon: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: 800,
    color: 'white',
    flexShrink: 0,
    boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
  },
  logoText: {
    fontSize: '17px',
    fontWeight: 700,
    letterSpacing: '-0.3px',
  },
  logoAccent: {
    background: 'linear-gradient(135deg, #3b82f6, #0ea5e9)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  logoSub: {
    fontSize: '11px',
    color: '#64748b',
    fontWeight: 400,
    marginTop: '1px',
  },
  nav: {
    flex: 1,
    padding: '8px 12px',
  },
  sectionLabel: {
    fontSize: '10px',
    textTransform: 'uppercase' as const,
    letterSpacing: '1.5px',
    color: '#475569',
    padding: '20px 14px 8px',
    fontWeight: 600,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 14px',
    borderRadius: '10px',
    textDecoration: 'none',
    color: '#94a3b8',
    fontSize: '13.5px',
    fontWeight: 500,
    transition: 'all 0.2s ease',
    marginBottom: '2px',
    position: 'relative' as const,
    border: '1px solid transparent',
  },
  navItemActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 14px',
    borderRadius: '10px',
    textDecoration: 'none',
    color: '#60a5fa',
    fontSize: '13.5px',
    fontWeight: 600,
    transition: 'all 0.2s ease',
    marginBottom: '2px',
    position: 'relative' as const,
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.2)',
  },
  footer: {
    padding: '16px 12px',
    borderTop: '1px solid rgba(148, 163, 184, 0.08)',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    marginBottom: '10px',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '15px',
    fontWeight: 700,
    color: 'white',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#e2e8f0',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden' as const,
    textOverflow: 'ellipsis' as const,
    lineHeight: '1.3',
  },
  userRole: {
    fontSize: '11px',
    color: '#64748b',
    lineHeight: '1.3',
    marginTop: '1px',
  },
  logoutBtn: {
    width: '100%',
    padding: '9px 12px',
    background: 'rgba(239, 68, 68, 0.06)',
    border: '1px solid rgba(239, 68, 68, 0.1)',
    borderRadius: '10px',
    color: '#f87171',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  activeDot: {
    position: 'absolute' as const,
    left: '0px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '3px',
    height: '20px',
    background: 'linear-gradient(180deg, #2563eb, #0ea5e9)',
    borderRadius: '0 4px 4px 0',
  },
};

/* ──────────── Component ──────────── */
export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme, fontSize, increaseFontSize, decreaseFontSize } = useTheme();
  const userRole = (session?.user as any)?.role || 'STUDENT';
  const departmentName = (session?.user as any)?.departmentName || '';

  const filteredMenu = menuItems.filter(
    (item) => !item.roles || item.roles.includes(userRole)
  );

  // Group menu items by section
  const sections: Record<string, MenuItem[]> = {};
  filteredMenu.forEach((item) => {
    const sec = item.section || 'general';
    if (!sections[sec]) sections[sec] = [];
    sections[sec].push(item);
  });

  return (
    <aside style={styles.sidebar}>
      {/* Logo Header */}
      <div style={styles.header}>
        <Link href="/dashboard" style={styles.logo}>
          <img src="/logo-tdmu.png" alt="TDMU Logo" style={{ width: '42px', height: '42px', objectFit: 'contain', flexShrink: 0 }} />
          <div>
            <div style={styles.logoText}>
              <span style={styles.logoAccent}>QLKH</span>{' '}
              <span style={{ color: '#cbd5e1' }}>TDMU</span>
            </div>
            <div style={styles.logoSub}>Quản lý Khoa học &amp; Công nghệ</div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav style={styles.nav}>
        {Object.entries(sections).map(([sectionKey, items]) => (
          <div key={sectionKey}>
            <div style={styles.sectionLabel}>{sectionLabels[sectionKey] || sectionKey}</div>
            {items.map((item, index) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  className="animate-fade-up"
                  href={item.href}
                  style={{
                    ...(isActive ? styles.navItemActive : styles.navItem),
                    animationDelay: `${index * 0.05}s`,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.currentTarget.style.color = '#e2e8f0';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#94a3b8';
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                >
                  {isActive && <div style={styles.activeDot} />}
                  <span style={{ display: 'flex', alignItems: 'center', width: '22px', justifyContent: 'center' }}>
                    {icons[item.icon]}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div style={styles.footer}>
        {/* Reading Mode Controls */}
        <div className="reading-toolbar" style={{ marginBottom: 10 }}>
          <button
            onClick={toggleTheme}
            className={theme === 'light' ? 'active' : ''}
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <div className="divider" />
          <button onClick={decreaseFontSize} title="Giảm cỡ chữ">A-</button>
          <span className="font-label">{fontSize}</span>
          <button onClick={increaseFontSize} title="Tăng cỡ chữ">A+</button>
        </div>

        <div style={styles.userCard}>
          <div style={styles.avatar}>
            {session?.user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={styles.userInfo}>
            <div style={styles.userName}>{session?.user?.name || 'Người dùng'}</div>
            <div style={styles.userRole}>{ROLE_MAP[userRole] || userRole}</div>
            {departmentName && (
              <div style={{ fontSize: '10px', color: '#475569', marginTop: '2px', whiteSpace: 'nowrap' as const, overflow: 'hidden' as const, textOverflow: 'ellipsis' as const }}>
                {departmentName}
              </div>
            )}
          </div>
        </div>
        <button
          style={styles.logoutBtn}
          onClick={() => signOut({ callbackUrl: '/' })}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.06)';
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.1)';
          }}
        >
          {icons.logout}
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}
