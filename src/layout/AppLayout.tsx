import { useState, type CSSProperties } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Drawer } from '@mantine/core';
import { Toaster } from '../components/common';
import { useAuth, useLayout } from '../hooks';
import { paths } from '../routes/paths';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const user = useAuth((s) => s.user);
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { sidebarCollapsed, toggleSidebar } = useLayout();

  if (!user) return <Navigate to={paths.login} replace state={{ from: location.pathname }} />;

  return (
    <div className="min-h-screen" style={{ '--sidebar-w': sidebarCollapsed ? '76px' : '260px' } as CSSProperties}>
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-w)] transition-[width] duration-200 lg:block">
        <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      </aside>

      <Drawer
        opened={menuOpen}
        onClose={() => setMenuOpen(false)}
        withCloseButton={false}
        size={280}
        padding={0}
        styles={{ body: { height: '100%', padding: 0 } }}
      >
        <Sidebar onNavigate={() => setMenuOpen(false)} />
      </Drawer>

      <div className="transition-[padding] duration-200 lg:pl-[var(--sidebar-w)]">
        <Header onOpenMenu={() => setMenuOpen(true)} />
        <main key={location.pathname} className="page-enter mx-auto w-full max-w-[1600px] p-3 sm:p-5 md:p-6">
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  );
}
