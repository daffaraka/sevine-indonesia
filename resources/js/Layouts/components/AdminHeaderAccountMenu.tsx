import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, UserCog } from 'lucide-react';

interface AdminHeaderAccountMenuProps {
  userName: string;
  onOpenEditProfile: () => void;
  onLogout?: () => void;
}

export const AdminHeaderAccountMenu: React.FC<AdminHeaderAccountMenuProps> = ({
  userName,
  onOpenEditProfile,
  onLogout,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        title={`Akun aktif: ${userName}`}
        className={`flex items-center gap-2 px-2 py-1 rounded-md border transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#1B2E4B] border-slate-500'
            : 'bg-[#1B2E4B] hover:bg-slate-700/80 border-slate-700'
        }`}
      >
        <div className="w-6 h-6 rounded-md bg-blue-700 border border-blue-500 flex items-center justify-center font-mono text-[11px] font-semibold text-white shrink-0">
          {initials || 'AD'}
        </div>
        <span className="hidden sm:inline text-xs font-medium text-white max-w-[140px] truncate">
          {userName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
            isOpen ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="Menu Akun Header"
          className="absolute right-0 top-full mt-2 w-52 z-50 rounded-lg bg-[#0d1d35] border border-slate-600/80 shadow-lg py-1.5 text-xs"
        >
          <div className="px-3 py-1.5 border-b border-slate-700/60 mb-1">
            <p className="font-semibold text-white truncate">{userName}</p>
            <p className="text-[10px] text-slate-400 truncate">Administrator</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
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
                setIsOpen(false);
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
    </div>
  );
};
