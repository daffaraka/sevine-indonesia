import React, { useState } from 'react';
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { AdminMenuKey, AdminMenuMeta } from '../types/AdminDashboardTypes';

interface AdminDashboardLayoutProps {
  children: React.ReactNode;
  activeMenuTitle?: string;
  activeMenuKey: AdminMenuKey;
  menuItems: AdminMenuMeta[];
  menuCounts: Partial<Record<AdminMenuKey, string>>;
  searchQuery: string;
  sessionChangeCount?: number;
  lastUpdatedAt?: string;
  liveOnlineVisitors?: number;
  userName?: string;
  onSearchChange: (query: string) => void;
  onNavigateItem?: () => void;
  onOpenEditProfile: () => void;
  onLogout?: () => void;
}

export const AdminDashboardLayout: React.FC<AdminDashboardLayoutProps> = ({
  children,
  activeMenuTitle = 'Ringkasan Utama',
  activeMenuKey,
  menuItems,
  menuCounts,
  searchQuery,
  sessionChangeCount,
  lastUpdatedAt,
  liveOnlineVisitors,
  userName,
  onSearchChange,
  onNavigateItem,
  onOpenEditProfile,
  onLogout,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  return (
    <div className="flex h-dvh w-full bg-doff-linen text-doff-navy font-sans antialiased overflow-hidden">
      <AdminSidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        activeMenu={activeMenuKey}
        menuItems={menuItems}
        menuCounts={menuCounts}
        activeRoleName="Administrator"
        userName={userName}
        onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
        onCloseMobile={() => setIsMobileOpen(false)}
        onNavigateItem={onNavigateItem}
        onOpenEditProfile={onOpenEditProfile}
        onLogout={onLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-doff-linen">
        <AdminHeader
          activeMenuKey={activeMenuKey}
          activeMenuTitle={activeMenuTitle}
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          sessionChangeCount={sessionChangeCount}
          lastUpdatedAt={lastUpdatedAt}
          liveOnlineVisitors={liveOnlineVisitors}
          canOpenMonitoring={menuItems.some((m) => m.key === 'monitoring')}
          userName={userName}
          onOpenEditProfile={onOpenEditProfile}
          onLogout={onLogout}
        />
        <main className="flex-1 min-w-0 min-h-0 w-full overflow-y-auto p-2 sm:p-5 md:p-6 xl:px-6 2xl:px-6 bg-gray-300/10">
          <div className="w-full max-w-[1920px] 2xl:max-w-[2240px] mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
