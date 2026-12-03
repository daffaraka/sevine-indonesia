import React from 'react';
import { Link } from '@inertiajs/react';
import { Search, ShieldCheck } from 'lucide-react';
import { AdminRoleItem } from '../../types/AdminDashboardTypes';
import { AdminButton } from '../admin-datatable/AdminButton';
import { ADMIN_ROUTE_BY_MENU } from '../../services/AdminInertiaBridge';

interface AdminUserToolbarProps {
  totalCount: number;
  activeCount: number;
  roles: AdminRoleItem[];
  searchQuery: string;
  selectedRoleId: string;
  selectedStatus: 'all' | 'active' | 'inactive';
  canManageRoles: boolean;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (roleId: string) => void;
  onStatusChange: (status: 'all' | 'active' | 'inactive') => void;
  onAddUser: () => void;
}

export const AdminUserToolbar: React.FC<AdminUserToolbarProps> = ({
  totalCount,
  activeCount,
  roles,
  searchQuery,
  selectedRoleId,
  selectedStatus,
  canManageRoles,
  onSearchChange,
  onRoleFilterChange,
  onStatusChange,
  onAddUser,
}) => {
  return (
    <div className="p-4 border-b border-doff-border space-y-3 bg-white rounded-t-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-doff-navy">
            Manajemen User &amp; Penugasan RBAC
          </h2>
          <p className="text-xs text-doff-muted font-mono">
            Total {totalCount} akun terdaftar · {activeCount} akun aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManageRoles && (
            <Link
              href={ADMIN_ROUTE_BY_MENU.access}
              prefetch
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-doff-navy bg-white border border-doff-border rounded-md hover:bg-doff-subtle transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-doff-terracotta shrink-0" />
              <span>Kelola Role RBAC</span>
            </Link>
          )}
          <AdminButton variant="primary" onClick={onAddUser}>
            + Tambah User
          </AdminButton>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama, email, atau role..."
            className="w-full bg-white border border-doff-border rounded-sm px-3 py-1.5 pl-8 text-xs text-doff-navy placeholder-doff-muted focus:outline-none focus:border-doff-navy focus:ring-1 focus:ring-doff-navy shadow-sm"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-doff-muted" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedRoleId}
            onChange={(e) => onRoleFilterChange(e.target.value)}
            aria-label="Filter Role User"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Role RBAC</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                Role: {role.name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) =>
              onStatusChange(e.target.value as 'all' | 'active' | 'inactive')
            }
            aria-label="Filter Status Akun"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
      </div>
    </div>
  );
};
