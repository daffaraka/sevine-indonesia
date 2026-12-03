import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ShieldCheck } from 'lucide-react';
import { AdminMenuKey, AdminRoleItem } from '../../types/AdminDashboardTypes';
import { ADMIN_MENU_DEFINITIONS } from '../../services/AdminDashboardService';

interface AdminUserRbacSelectorProps {
  roles: AdminRoleItem[];
  selectedRoleIds: string[];
  directPermissions: AdminMenuKey[];
  onToggleRole: (roleId: string) => void;
  onToggleDirectPermission: (permission: AdminMenuKey) => void;
}

export const AdminUserRbacSelector: React.FC<AdminUserRbacSelectorProps> = ({
  roles,
  selectedRoleIds,
  directPermissions,
  onToggleRole,
  onToggleDirectPermission,
}) => {
  const [showDirectPermissions, setShowDirectPermissions] = useState(
    directPermissions.length > 0,
  );

  const labelByKey = useMemo(
    () =>
      Object.fromEntries(ADMIN_MENU_DEFINITIONS.map((m) => [m.key, m.label])) as Record<
        AdminMenuKey,
        string
      >,
    [],
  );

  const inheritedPermissions = useMemo(() => {
    const inherited = new Set<AdminMenuKey>();
    roles
      .filter((role) => selectedRoleIds.includes(role.id))
      .forEach((role) => role.permissions.forEach((perm) => inherited.add(perm)));
    return inherited;
  }, [roles, selectedRoleIds]);

  const effectivePermissions = useMemo(() => {
    const combined = new Set<AdminMenuKey>(inheritedPermissions);
    directPermissions.forEach((perm) => combined.add(perm));
    return Array.from(combined);
  }, [inheritedPermissions, directPermissions]);

  return (
    <div className="space-y-3 pt-1">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="font-semibold text-doff-navy flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-doff-terracotta" />
            <span>Pilihan Role RBAC (Minimal 1) *</span>
          </label>
          <span className="text-[11px] font-mono text-doff-muted">
            {selectedRoleIds.length} role dipilih
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {roles.map((role) => {
            const isSelected = selectedRoleIds.includes(role.id);
            return (
              <label
                key={role.id}
                className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-300 text-doff-navy'
                    : 'bg-slate-50/70 border-slate-200 text-slate-600 hover:bg-slate-100/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggleRole(role.id)}
                  className="mt-0.5 rounded-sm border-doff-border text-doff-navy"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold text-xs text-doff-navy">{role.name}</span>
                    {role.isSystem && (
                      <span className="text-[9px] font-mono uppercase px-1 py-0.2 rounded bg-doff-navy/10 text-doff-navy">
                        Sistem
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-doff-muted leading-snug line-clamp-2">
                    {role.description}
                  </p>
                  <p className="text-[10px] font-mono text-doff-slate">
                    {role.permissions.length} modul akses
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Opsional: Izin Modul Tambahan Langsung */}
      <div className="border border-doff-border rounded-lg bg-doff-subtle/30 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDirectPermissions((prev) => !prev)}
          className="w-full px-3 py-2 flex items-center justify-between text-left text-xs font-semibold text-doff-navy hover:bg-doff-subtle/60 transition-colors cursor-pointer"
        >
          <span>
            Izin Tambahan Khusus (Direct Permission) — Opsional
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-doff-muted">
            {directPermissions.length > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                +{directPermissions.length} khusus
              </span>
            )}
            {showDirectPermissions ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {showDirectPermissions && (
          <div className="p-3 border-t border-doff-border bg-white grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {ADMIN_MENU_DEFINITIONS.map((menu) => {
              const fromRole = inheritedPermissions.has(menu.key);
              const isDirect = directPermissions.includes(menu.key);

              return (
                <label
                  key={menu.key}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-[11px] ${
                    fromRole
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900 cursor-default'
                      : isDirect
                        ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-600 cursor-pointer hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={fromRole || isDirect}
                      disabled={fromRole}
                      onChange={() => onToggleDirectPermission(menu.key)}
                      className="rounded-sm border-doff-border text-doff-navy disabled:opacity-60"
                    />
                    <span className="truncate">{menu.label}</span>
                  </span>
                  {fromRole && (
                    <span className="text-[9px] font-mono text-emerald-700 shrink-0">
                      Dari Role
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Ringkasan Izin Modul Efektif */}
      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
        <p className="text-[11px] font-semibold text-doff-navy">
          Ringkasan Akses Efektif ({effectivePermissions.length} modul):
        </p>
        {effectivePermissions.length === 0 ? (
          <p className="text-[11px] text-doff-muted">Pilih minimal satu role RBAC di atas.</p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {effectivePermissions.map((perm) => (
              <span
                key={perm}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-doff-navy border border-slate-200"
              >
                {labelByKey[perm] || perm}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
