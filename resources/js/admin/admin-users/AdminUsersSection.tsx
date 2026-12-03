import React, { useMemo, useState } from 'react';
import {
  AdminRoleItem,
  AdminUserItem,
  AdminUserMutationPayload,
} from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminUserToolbar } from './AdminUserToolbar';
import { AdminUserTable, UserSortField } from './AdminUserTable';
import { AdminUserFormModal } from './AdminUserFormModal';

interface AdminUsersSectionProps {
  users: AdminUserItem[];
  roles: AdminRoleItem[];
  currentUserId?: string;
  externalSearch?: string;
  canManageRoles: boolean;
  onSaveUser: (
    payload: AdminUserMutationPayload,
    editId: string | undefined,
    onSuccess: () => void,
  ) => void;
  onToggleStatus: (id: string) => void;
  onDeleteUser: (id: string) => void;
}

export const AdminUsersSection: React.FC<AdminUsersSectionProps> = ({
  users,
  roles,
  currentUserId,
  externalSearch = '',
  canManageRoles,
  onSaveUser,
  onToggleStatus,
  onDeleteUser,
}) => {
  const [searchQuery, setSearchQuery] = useState(externalSearch);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortField, setSortField] = useState<UserSortField>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUserItem | null>(null);

  const activeCount = useMemo(
    () => users.filter((user) => user.isActive).length,
    [users],
  );

  const handleSort = (field: UserSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredUsers = useMemo(() => {
    const query = (searchQuery || externalSearch).trim().toLowerCase();

    const filtered = users.filter((user) => {
      const roleNames = user.roles.map((r) => r.name.toLowerCase()).join(' ');
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        roleNames.includes(query);

      const matchesRole =
        selectedRoleId === 'all' || user.roleIds.includes(selectedRoleId);

      const matchesStatus =
        selectedStatus === 'all' ||
        (selectedStatus === 'active' ? user.isActive : !user.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const comparison =
        sortField === 'status'
          ? Number(b.isActive) - Number(a.isActive)
          : a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [users, searchQuery, externalSearch, selectedRoleId, selectedStatus, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white border border-doff-border rounded-xl flex flex-col shadow-md">
      <AdminUserToolbar
        totalCount={users.length}
        activeCount={activeCount}
        roles={roles}
        searchQuery={searchQuery}
        selectedRoleId={selectedRoleId}
        selectedStatus={selectedStatus}
        canManageRoles={canManageRoles}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onRoleFilterChange={(value) => {
          setSelectedRoleId(value);
          setCurrentPage(1);
        }}
        onStatusChange={(value) => {
          setSelectedStatus(value);
          setCurrentPage(1);
        }}
        onAddUser={() => {
          setEditingUser(null);
          setIsModalOpen(true);
        }}
      />

      <AdminUserTable
        items={paginatedUsers}
        currentUserId={currentUserId}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onToggleStatus={onToggleStatus}
        onEdit={(user) => {
          setEditingUser(user);
          setIsModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      <AdminDatatablePagination
        filteredCount={filteredUsers.length}
        currentPage={safePage}
        pageSize={pageSize}
        itemLabel="user"
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <AdminUserFormModal
        isOpen={isModalOpen}
        editingUser={editingUser}
        currentUserId={currentUserId}
        roles={roles}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveUser}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus User"
        targetName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ''}
        warningDetail="Akun user ini akan dihapus permanen beserta penugasan role RBAC miliknya dan tidak lagi dapat login."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteUser(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
