import React from 'react';
import { AdminMenuKey, AdminUserItem } from '../../types/AdminDashboardTypes';
import { ADMIN_MENU_DEFINITIONS } from '../../services/AdminDashboardService';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import {
  TableDeleteActionButton,
  TableEditActionButton,
} from '../admin-shared/TableActionButtons';

export type UserSortField = 'name' | 'status';

interface AdminUserTableProps {
  items: AdminUserItem[];
  currentUserId?: string;
  sortField: UserSortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: UserSortField) => void;
  onToggleStatus: (id: string) => void;
  onEdit: (user: AdminUserItem) => void;
  onDelete: (user: AdminUserItem) => void;
}

const MENU_LABEL_BY_KEY = Object.fromEntries(
  ADMIN_MENU_DEFINITIONS.map((menu) => [menu.key, menu.label]),
) as Record<AdminMenuKey, string>;

export const AdminUserTable: React.FC<AdminUserTableProps> = ({
  items,
  currentUserId,
  sortField,
  sortOrder,
  onSort,
  onToggleStatus,
  onEdit,
  onDelete,
}) => {
  const getSortSublabel = (field: UserSortField) => {
    if (sortField !== field) return undefined;
    return sortOrder === 'asc' ? 'Aktif: Naik (A → Z)' : 'Aktif: Turun (Z → A)';
  };

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-doff-subtle/80 text-doff-muted font-mono text-[11px] uppercase tracking-wider border-b border-doff-border">
          <tr>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('name')}
            >
              <AdminTooltip
                content="Klik Nama User untuk melakukan sorting"
                sublabel={getSortSublabel('name')}
              >
                <span>
                  Nama &amp; Email{' '}
                  {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Role RBAC</th>
            <th className="p-3 font-semibold">Akses Modul</th>
            <th className="p-3 font-semibold">Login Terakhir</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('status')}
            >
              <AdminTooltip
                content="Klik Status untuk melakukan sorting"
                sublabel={getSortSublabel('status')}
              >
                <span>
                  Status{' '}
                  {sortField === 'status' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold text-left">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-doff-border/70 font-mono bg-white">
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data user yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map((user) => {
              const isSelf = user.id === currentUserId;
              const previewPerms = user.allPermissions.slice(0, 3);
              const extraPermCount = Math.max(0, user.allPermissions.length - previewPerms.length);

              return (
                <tr
                  key={user.id}
                  className="transition-colors odd:bg-white even:bg-doff-subtle/60 hover:bg-blue-100/60"
                >
                  <td className="p-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="font-sans font-semibold text-doff-navy">{user.name}</p>
                        {isSelf && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            Anda
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-doff-muted truncate">{user.email}</p>
                    </div>
                  </td>

                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.length > 0 ? (
                        user.roles.map((role) => (
                          <span
                            key={role.id}
                            className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200"
                          >
                            {role.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-doff-muted">Belum ada role</span>
                      )}
                    </div>
                  </td>

                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-1 max-w-xs">
                      {previewPerms.map((perm) => (
                        <span
                          key={perm}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-doff-navy border border-slate-200"
                        >
                          {MENU_LABEL_BY_KEY[perm] || perm}
                        </span>
                      ))}
                      {extraPermCount > 0 && (
                        <AdminTooltip
                          content={user.allPermissions
                            .map((perm) => MENU_LABEL_BY_KEY[perm] || perm)
                            .join(', ')}
                        >
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-doff-subtle text-doff-slate border border-doff-border cursor-help">
                            +{extraPermCount} modul
                          </span>
                        </AdminTooltip>
                      )}
                      {user.directPermissions.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-50 text-amber-800 border border-amber-200">
                          +{user.directPermissions.length} khusus
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="p-3 whitespace-nowrap text-[11px] text-doff-slate">
                    {user.lastLoginAt}
                  </td>

                  <td className="p-3 whitespace-nowrap">
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => onToggleStatus(user.id)}
                      title={
                        isSelf
                          ? 'Akun yang sedang login tidak dapat dinonaktifkan'
                          : 'Klik untuk ubah status aktif akun'
                      }
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] border font-mono font-medium shadow-2xs transition-colors ${
                        isSelf ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'
                      } ${
                        user.isActive
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                          : 'text-doff-muted bg-doff-subtle border-doff-border hover:bg-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          user.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      <span>{user.isActive ? 'Aktif' : 'Nonaktif'}</span>
                    </button>
                  </td>

                  <td className="p-3 text-left whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <TableEditActionButton
                        title="Edit User & RBAC"
                        ariaLabel={`Edit ${user.name}`}
                        onClick={() => onEdit(user)}
                      />
                      {!isSelf && (
                        <TableDeleteActionButton
                          title="Hapus User"
                          ariaLabel={`Hapus ${user.name}`}
                          onClick={() => onDelete(user)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
