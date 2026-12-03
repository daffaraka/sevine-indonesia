import React, { useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import { AdminCareerItem } from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminCareerFormModal } from './AdminCareerFormModal';
import { AdminCareerPreviewModal } from './AdminCareerPreviewModal';
import { AdminCareerToolbar } from './AdminCareerToolbar';
import { AdminCareerTable, CareerSortField } from './AdminCareerTable';

interface AdminCareersSectionProps {
  careers: AdminCareerItem[];
  externalSearch: string;
  onSaveCareer: (payload: Omit<AdminCareerItem, 'id' | 'updatedAt'>, editId?: string) => void;
  onDeleteCareer: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export const AdminCareersSection: React.FC<AdminCareersSectionProps> = ({
  careers,
  externalSearch,
  onSaveCareer,
  onDeleteCareer,
  onToggleStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState(externalSearch);
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [sortField, setSortField] = useState<CareerSortField>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCareer, setEditingCareer] = useState<AdminCareerItem | null>(null);
  const [previewCareer, setPreviewCareer] = useState<AdminCareerItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCareerItem | null>(null);

  const handleSort = (field: CareerSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredCareers = useMemo(() => {
    const query = (searchQuery || externalSearch).trim().toLowerCase();
    const list = careers.filter((item) => {
      const matchSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.division.toLowerCase().includes(query);
      const matchLocation = locationFilter === 'all' || item.location === locationFilter;
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' ? item.isActive : !item.isActive);
      return matchSearch && matchLocation && matchStatus;
    });

    return list.sort((a, b) => {
      const comparison =
        sortField === 'location'
          ? a.location.localeCompare(b.location)
          : a.title.localeCompare(b.title);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [careers, searchQuery, externalSearch, locationFilter, statusFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredCareers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCareers = filteredCareers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="bg-white border border-doff-border rounded-lg flex flex-col shadow-md">
      <AdminCareerToolbar
        totalCount={careers.length}
        searchQuery={searchQuery}
        locationFilter={locationFilter}
        statusFilter={statusFilter}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onLocationChange={(value) => {
          setLocationFilter(value);
          setCurrentPage(1);
        }}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        onAddCareer={() => {
          router.visit('/admin/careers/create');
        }}
      />

      <AdminCareerTable
        items={paginatedCareers}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onToggleStatus={onToggleStatus}
        onPreview={setPreviewCareer}
        onEdit={(career) => {
          setEditingCareer(career);
          setIsModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      <AdminDatatablePagination
        filteredCount={filteredCareers.length}
        currentPage={safePage}
        pageSize={pageSize}
        itemLabel="lowongan"
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <AdminCareerFormModal
        isOpen={isModalOpen}
        editingCareer={editingCareer}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveCareer}
      />

      <AdminCareerPreviewModal
        career={previewCareer}
        onClose={() => setPreviewCareer(null)}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus Lowongan"
        targetName={deleteTarget?.title || ''}
        warningDetail="Lowongan yang dihapus tidak dapat dipulihkan dan akan langsung hilang dari portal karir."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteCareer(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
