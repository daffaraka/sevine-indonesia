import React, { useMemo, useState } from 'react';
import { AdminPartnerItem } from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminPartnerFormModal } from './AdminPartnerFormModal';
import { AdminCollaborationToolbar } from './AdminCollaborationToolbar';
import {
  AdminCollaborationTable,
  CollaborationSortField,
} from './AdminCollaborationTable';

interface AdminCollaborationDatatableProps {
  partners: AdminPartnerItem[];
  externalSearch: string;
  onSavePartner: (payload: Omit<AdminPartnerItem, 'id'>, editId?: string) => void;
  onDeletePartner: (id: string) => void;
}

export const AdminCollaborationDatatable: React.FC<AdminCollaborationDatatableProps> = ({
  partners,
  externalSearch,
  onSavePartner,
  onDeletePartner,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>(externalSearch);
  const [sectorFilter, setSectorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<CollaborationSortField>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<AdminPartnerItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPartnerItem | null>(null);

  const sectors = useMemo(
    () => Array.from(new Set(partners.map((p) => p.category))),
    [partners],
  );

  const handleSort = (field: CollaborationSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredPartners = useMemo(() => {
    const query = (searchQuery || externalSearch).trim().toLowerCase();
    const list = partners.filter((p) => {
      const matchSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.categoryLabel.toLowerCase().includes(query) ||
        p.role.toLowerCase().includes(query);
      const matchSector = sectorFilter === 'all' || p.category === sectorFilter;
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'Mitra Aktif'
          ? p.status === 'Mitra Aktif'
          : p.status !== 'Mitra Aktif');
      return matchSearch && matchSector && matchStatus;
    });

    return list.sort((a, b) => {
      const comparison =
        sortField === 'categoryLabel'
          ? a.categoryLabel.localeCompare(b.categoryLabel)
          : a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [partners, searchQuery, externalSearch, sectorFilter, statusFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPartners = filteredPartners.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="bg-white border border-doff-border rounded-lg flex flex-col shadow-md">
      <AdminCollaborationToolbar
        totalCount={partners.length}
        sectors={sectors}
        searchQuery={searchQuery}
        sectorFilter={sectorFilter}
        statusFilter={statusFilter}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onSectorChange={(value) => {
          setSectorFilter(value);
          setCurrentPage(1);
        }}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        onAddPartner={() => {
          setEditingPartner(null);
          setIsModalOpen(true);
        }}
      />

      <AdminCollaborationTable
        items={paginatedPartners}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onEdit={(partner) => {
          setEditingPartner(partner);
          setIsModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      <AdminDatatablePagination
        filteredCount={filteredPartners.length}
        currentPage={safePage}
        pageSize={pageSize}
        itemLabel="mitra"
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <AdminPartnerFormModal
        isOpen={isModalOpen}
        editingPartner={editingPartner}
        onClose={() => setIsModalOpen(false)}
        onSave={onSavePartner}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus Mitra"
        targetName={deleteTarget?.name || ''}
        warningDetail="Data mitra yang dihapus akan hilang dari daftar kolaborasi dan carousel publik."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeletePartner(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
