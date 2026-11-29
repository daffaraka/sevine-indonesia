import React, { useMemo, useState } from 'react';
import { AdminEventItem } from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminEventFormModal } from './AdminEventFormModal';
import { AdminEventGalleryModal } from './AdminEventGalleryModal';
import { AdminEventsToolbar } from './AdminEventsToolbar';
import { AdminEventsTable, EventSortField } from './AdminEventsTable';

interface AdminEventsDatatableProps {
  events: AdminEventItem[];
  externalSearch: string;
  onSaveEvent: (payload: Omit<AdminEventItem, 'id'>, editId?: string) => void;
  onDeleteEvent: (id: string) => void;
}

export const AdminEventsDatatable: React.FC<AdminEventsDatatableProps> = ({
  events,
  externalSearch,
  onSaveEvent,
  onDeleteEvent,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>(externalSearch);
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<EventSortField>('year');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<AdminEventItem | null>(null);
  const [previewEvent, setPreviewEvent] = useState<AdminEventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminEventItem | null>(null);

  const years = useMemo(
    () => Array.from(new Set(events.map((e) => e.year))).sort((a, b) => b.localeCompare(a)),
    [events],
  );

  const handleSort = (field: EventSortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder(field === 'year' ? 'desc' : 'asc');
    }
  };

  const filteredEvents = useMemo(() => {
    const query = (searchQuery || externalSearch).trim().toLowerCase();
    const list = events.filter((e) => {
      const matchSearch =
        !query ||
        e.title.toLowerCase().includes(query) ||
        e.location.toLowerCase().includes(query) ||
        e.description.toLowerCase().includes(query);
      const matchYear = yearFilter === 'all' || e.year === yearFilter;
      return matchSearch && matchYear;
    });

    return list.sort((a, b) => {
      const comparison =
        sortField === 'year'
          ? a.year.localeCompare(b.year)
          : a.title.localeCompare(b.title);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [events, searchQuery, externalSearch, yearFilter, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedEvents = filteredEvents.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="bg-white border border-doff-border rounded-lg flex flex-col shadow-md">
      <AdminEventsToolbar
        totalCount={events.length}
        years={years}
        searchQuery={searchQuery}
        yearFilter={yearFilter}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        onYearChange={(value) => {
          setYearFilter(value);
          setCurrentPage(1);
        }}
        onAddEvent={() => {
          setEditingEvent(null);
          setIsModalOpen(true);
        }}
      />

      <AdminEventsTable
        items={paginatedEvents}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onPreview={setPreviewEvent}
        onEdit={(evt) => {
          setEditingEvent(evt);
          setIsModalOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      <AdminDatatablePagination
        filteredCount={filteredEvents.length}
        currentPage={safePage}
        pageSize={pageSize}
        itemLabel="event"
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <AdminEventFormModal
        isOpen={isModalOpen}
        editingEvent={editingEvent}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveEvent}
      />

      <AdminEventGalleryModal
        event={previewEvent}
        onClose={() => setPreviewEvent(null)}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus Event"
        targetName={deleteTarget?.title || ''}
        warningDetail="Dokumentasi beserta daftar foto galeri event ini akan dihapus dari daftar aktif."
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteEvent(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
