import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AdminMenuKey, AdminMenuMeta } from '../../types/AdminDashboardTypes';
import { AdminSidebarNavGroup } from './AdminSidebarNavGroup';
import { AdminSidebarAccountMenu } from './AdminSidebarAccountMenu';

interface AdminSidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  activeMenu: AdminMenuKey;
  menuItems: AdminMenuMeta[];
  menuCounts: Partial<Record<AdminMenuKey, string>>;
  activeRoleName: string;
  userName?: string;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigateItem?: () => void;
  onOpenEditProfile: () => void;
  onLogout?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isCollapsed,
  isMobileOpen,
  activeMenu,
  menuItems,
  menuCounts,
  activeRoleName,
  userName = 'Admin Sevine',
  onToggleCollapse,
  onCloseMobile,
  onNavigateItem,
  onOpenEditProfile,
  onLogout,
}) => {
  const groups = Array.from(new Set(menuItems.map((item) => item.group)));

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-50 h-dvh lg:h-full shrink-0 bg-[#071c3b] border-r border-slate-700/60 shadow-md transition-all duration-300 flex flex-col text-slate-100 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-16' : 'w-64'}`}
      >
        {/* Desktop Right-Edge Centered Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
          aria-label={isCollapsed ? 'Perluas Sidebar' : 'Ciutkan Sidebar'}
          className="hidden lg:flex items-center justify-center w-6 h-8 rounded-md bg-white hover:bg-slate-100 text-doff-navy border border-slate-200 shadow-doff-sm absolute top-1/2 -translate-y-1/2 -right-3 z-30 transition-colors cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Brand Header */}
        <div className="h-14 border-b border-slate-700/60 px-4 flex items-center justify-between shrink-0 bg-[#132238]">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-sm bg-white flex items-center justify-center shrink-0 shadow-sm overflow-hidden p-0.5">
              <img
                src="/assets/brands/logo-cv-sevine-indonesia.png"
                alt="Logo CV. Sevine Indonesia"
                className="w-full h-full object-contain"
              />
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <h1 className="font-bold text-xs tracking-wider text-white uppercase truncate">
                  CV. Sevine Indonesia
                </h1>
                <p className="text-[10px] font-mono text-slate-400 truncate">
                  Backoffice &amp; CMS
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            onClick={onCloseMobile}
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 min-h-0 overflow-y-auto px-2.5 py-3 space-y-3.5 text-xs">
          {groups.map((group) => (
            <AdminSidebarNavGroup
              key={group}
              group={group}
              items={menuItems.filter((item) => item.group === group)}
              activeMenu={activeMenu}
              isCollapsed={isCollapsed}
              menuCounts={menuCounts}
              onNavigateItem={onNavigateItem}
              onCloseMobile={onCloseMobile}
            />
          ))}
        </nav>

        {/* Sidebar Account Footer (Always Visible at Bottom) */}
        <AdminSidebarAccountMenu
          isCollapsed={isCollapsed}
          userName={userName}
          activeRoleName={activeRoleName}
          onOpenEditProfile={() => {
            onCloseMobile();
            onOpenEditProfile();
          }}
          onLogout={onLogout}
        />
      </aside>
    </>
  );
};
