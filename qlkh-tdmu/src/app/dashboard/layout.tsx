import Sidebar from '@/components/Sidebar';
import ChatBox from '@/components/ChatBox';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: 'var(--sidebar-width)',
          padding: '30px 40px',
          minHeight: '100vh',
        }}
      >
        {children}
      </main>
      <ChatBox />
    </div>
  );
}
