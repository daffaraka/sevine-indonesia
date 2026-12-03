import React, { useMemo, useState } from 'react';
import { AdminUserItem } from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminUserToolbar } from './AdminUserToolbar';
import { AdminUserTable, UserSortField } from './AdminUserTable';
import { AdminUserFormModal } from './AdminUserFormModal';

export interface AdminSimpleUserPayload {
  name: string;
  email: string;
  password?: string;
  password_confirmation?: string;
  isActive: boolean;
}

interface AdminUsersSectionProps {
  users: AdminUserItem[];
  currentUserId?: string;
  externalSearch?: string;
  onSaveUser: (
    payload: AdminSimpleUserPayload,
    editId: string | undefined,
    onSuccess: () => void,
  ) => void;
  onToggleStatus: (id: string) => void;
  onDeleteUser: (id: string) => void;
}

export const AdminUsersSection: React.FC<AdminUsersSectionProps> = ({
  users,
  currentUserId,
  externalSearch = '',
  onSaveUser,
  onToggleStatus,
  onDeleteUser,
}) => {
  const [searchQuery, setSearchQuery] = useState(externalSearch);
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
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === 'all' ||
        (selectedStatus === 'active' ? user.isActive : !user.isActive);

      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const comparison =
        sortField === 'status'
          ? Number(b.isActive) - Number(a.isActive)
          : a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [users, searchQuery, externalSearch, selectedStatus, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white border border-doff-border rounded-xl flex flex-col shadow-md">
      <AdminUserToolbar
        totalCount={users.length}
        activeCount={activeCount}
        searchQuery={searchQuery}
        selectedStatus={selectedStatus}
        onSearchChange={(value) => {
          setSearchQuery(value);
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
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveUser}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus User"
        targetName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.email})` : ''}
        warningDetail="Akun user ini akan dihapus permanen dan tidak lagi dapat login ke dashboard admin."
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
