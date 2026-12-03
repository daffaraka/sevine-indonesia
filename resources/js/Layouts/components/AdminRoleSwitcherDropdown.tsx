import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Shield } from 'lucide-react';
import { AdminRoleItem } from '../../types/AdminDashboardTypes';

interface AdminRoleSwitcherDropdownProps {
  roles: AdminRoleItem[];
  activeRoleId: string;
  onSwitchRole: (roleId: string) => void;
}

export const AdminRoleSwitcherDropdown: React.FC<AdminRoleSwitcherDropdownProps> = ({
  roles,
  activeRoleId,
  onSwitchRole,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentRoleName = roles.find((role) => role.id === activeRoleId)?.name || 'Staf';

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Simulasi Role Akses"
        className="inline-flex items-center gap-1.5 bg-[#1B2E4B] hover:bg-[#233a5e] border border-slate-600/80 px-2.5 py-1 rounded-md text-[11px] font-mono text-slate-100 shadow-sm transition-colors cursor-pointer"
      >
        <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="font-medium text-white max-w-[110px] truncate">{currentRoleName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Daftar Role Akses"
          className="absolute right-0 mt-1.5 min-w-[180px] rounded-lg bg-[#132238] border border-slate-700/90 shadow-lg py-1 z-50"
        >
          <div className="px-3 py-1.5 border-b border-slate-700/60 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Simulasi Role
          </div>
          <div className="py-1 max-h-60 overflow-y-auto custom-scrollbar">
            {roles.map((role) => {
              const isSelected = role.id === activeRoleId;
              return (
                <button
                  key={role.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSwitchRole(role.id);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-1.5 text-left text-xs font-mono flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/20 text-white font-semibold'
                      : 'text-slate-300 hover:bg-[#1B2E4B] hover:text-white'
                  }`}
                >
                  <span className="truncate">{role.name}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
