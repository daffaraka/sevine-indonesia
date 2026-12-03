import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, LogOut, UserCog } from 'lucide-react';

interface AdminSidebarAccountMenuProps {
  isCollapsed: boolean;
  userName: string;
  activeRoleName: string;
  onOpenEditProfile: () => void;
  onLogout?: () => void;
}

export const AdminSidebarAccountMenu: React.FC<AdminSidebarAccountMenuProps> = ({
  isCollapsed,
  userName,
  activeRoleName,
  onOpenEditProfile,
  onLogout,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  return (
    <div
      ref={containerRef}
      className="relative p-2.5 border-t border-slate-700/60 shrink-0 bg-[#132238]"
    >
      {isMenuOpen && (
        <div
          role="menu"
          aria-label="Menu Akun Admin"
          className={`absolute bottom-full mb-2 z-50 rounded-lg bg-[#0d1d35] border border-slate-600/80 shadow-lg py-1.5 text-xs ${
            isCollapsed ? 'left-2 w-48' : 'left-2.5 right-2.5'
          }`}
        >
          <div className="px-3 py-1.5 border-b border-slate-700/60 mb-1">
            <p className="font-semibold text-white truncate">{userName}</p>
            <p className="text-[10px] text-slate-400 truncate">{activeRoleName}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsMenuOpen(false);
              onOpenEditProfile();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-left text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <UserCog className="w-4 h-4 text-sky-400 shrink-0" />
            <span>Edit Profil</span>
          </button>
          {onLogout && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsMenuOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-left text-red-300 hover:text-red-200 hover:bg-red-500/15 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Keluar (Logout)</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsMenuOpen((prev) => !prev)}
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
        title={isCollapsed ? `${userName} (${activeRoleName})` : 'Menu Akun & Logout'}
        className={`w-full flex items-center rounded-lg p-1.5 transition-colors cursor-pointer ${
          isMenuOpen ? 'bg-white/15' : 'hover:bg-white/10'
        } ${isCollapsed ? 'justify-center' : 'justify-between gap-2'}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-blue-700 border border-blue-500 flex items-center justify-center font-mono text-xs font-semibold text-white shrink-0 shadow-2xs">
            {initials || 'AD'}
          </div>
          {!isCollapsed && (
            <div className="text-left min-w-0">
              <p className="text-xs font-semibold text-white truncate">{userName}</p>
              <p className="text-[10px] text-slate-400 font-mono truncate">{activeRoleName}</p>
            </div>
          )}
        </div>
        {!isCollapsed && (
          <ChevronUp
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
              isMenuOpen ? 'rotate-180 text-white' : ''
            }`}
          />
        )}
      </button>
    </div>
  );
};
