import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import {
  AdminInertiaSharedProps,
  AdminMenuKey,
  AlertState,
} from '../types/AdminDashboardTypes';
import { ADMIN_MENU_DEFINITIONS } from '../services/AdminDashboardService';
import {
  getMenuKeyFromUrl,
  logoutAdminSession,
  visitAdminMenu,
} from '../services/AdminInertiaBridge';
import { AdminDashboardLayout } from './AdminDashboardLayout';
import { AlertBanner } from './components/AlertBanner';
import { AdminProfileModal } from './components/AdminProfileModal';
import { AdminShellContext } from './AdminShellContext';

interface AdminInertiaShellProps {
  children: React.ReactNode;
}

export const AdminInertiaShell: React.FC<AdminInertiaShellProps> = ({ children }) => {
  const { url, props } = usePage<AdminInertiaSharedProps>();
  const activeMenuKey = useMemo<AdminMenuKey>(() => getMenuKeyFromUrl(url), [url]);

  const [headerSearch, setHeaderSearch] = useState<string>('');
  const [alert, setAlert] = useState<AlertState | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [sessionChangeCount, setSessionChangeCount] = useState<number>(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>('Tersinkron');
  const alertTimerRef = useRef<number | null>(null);

  const showAlert = useCallback((message: string, type: AlertState['type'] = 'info') => {
    setAlert({ message, type });
    if (type === 'success' || (type === 'warning' && message.includes('dihapus'))) {
      setSessionChangeCount((prev) => prev + 1);
      setLastUpdatedAt(
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      );
    }
    if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
    alertTimerRef.current = window.setTimeout(() => setAlert(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (alertTimerRef.current) window.clearTimeout(alertTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const flash = props.flash;
    if (!flash) return;
    if (flash.success) showAlert(flash.success, 'success');
    else if (flash.warning) showAlert(flash.warning, 'warning');
    else if (flash.info) showAlert(flash.info, 'info');
  }, [props.flash, showAlert]);

  const activeMenuMeta = useMemo(
    () => ADMIN_MENU_DEFINITIONS.find((item) => item.key === activeMenuKey),
    [activeMenuKey],
  );

  const handleHeaderSearch = useCallback(
    (query: string) => {
      setHeaderSearch(query);
      if (query.trim() && activeMenuKey === 'overview') {
        visitAdminMenu('products');
      }
    },
    [activeMenuKey],
  );

  const handleNavClick = useCallback(() => {
    setHeaderSearch('');
  }, []);

  const contextValue = useMemo(
    () => ({
      headerSearch,
      setHeaderSearch,
      showAlert,
    }),
    [headerSearch, showAlert],
  );

  return (
    <AdminShellContext.Provider value={contextValue}>
      <AdminDashboardLayout
        activeMenuTitle={activeMenuMeta?.title || 'Dashboard Admin'}
        activeMenuKey={activeMenuKey}
        menuItems={ADMIN_MENU_DEFINITIONS}
        menuCounts={props.adminShell?.menuCounts || {}}
        searchQuery={headerSearch}
        sessionChangeCount={sessionChangeCount}
        lastUpdatedAt={lastUpdatedAt}
        liveOnlineVisitors={props.liveOnlineVisitors ?? 0}
        userName={props.auth?.user?.name}
        onSearchChange={handleHeaderSearch}
        onNavigateItem={handleNavClick}
        onOpenEditProfile={() => setIsProfileModalOpen(true)}
        onLogout={logoutAdminSession}
      >
        {alert && (
          <AlertBanner
            message={alert.message}
            type={alert.type}
            onClose={() => setAlert(null)}
          />
        )}
        {children}
      </AdminDashboardLayout>
      <AdminProfileModal
        isOpen={isProfileModalOpen}
        currentName={props.auth?.user?.name || 'Admin Sevine'}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </AdminShellContext.Provider>
  );
};

export function renderAdminPersistentLayout(page: React.ReactNode): React.ReactNode {
  return <AdminInertiaShell>{page}</AdminInertiaShell>;
}
