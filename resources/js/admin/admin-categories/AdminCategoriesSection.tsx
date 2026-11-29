import React, { useMemo, useState } from 'react';
import { AdminCategoryItem, AdminProductItem } from '../../types/AdminDashboardTypes';
import { AdminDatatablePagination } from '../admin-datatable/AdminDatatablePagination';
import { AdminDeleteConfirmModal } from '../admin-shared/AdminDeleteConfirmModal';
import { AdminCategoryFormModal } from './AdminCategoryFormModal';
import { AdminCategoryToolbar } from './AdminCategoryToolbar';
import {
  AdminCategoryTable,
  CategorySortField,
  CategoryTableRowItem,
} from './AdminCategoryTable';

interface AdminCategoriesSectionProps {
  categories: AdminCategoryItem[];
  products: AdminProductItem[];
  externalSearch?: string;
  onSaveCategory: (payload: Omit<AdminCategoryItem, 'id'>, editId?: string) => void;
  onDeleteCategory: (id: string) => void;
}

export const AdminCategoriesSection: React.FC<AdminCategoriesSectionProps> = ({
  categories,
  products,
  externalSearch = '',
  onSaveCategory,
  onDeleteCategory,
}) => {
  const [searchQuery, setSearchQuery] = useState(externalSearch);
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortField, setSortField] = useState<CategorySortField>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    item: AdminCategoryItem;
    skuCount: number;
  } | null>(null);

  const handleSort = (field: CategorySortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredRows = useMemo<CategoryTableRowItem[]>(() => {
    const query = (searchQuery || externalSearch).trim().toLowerCase();
    const mapped = categories.map((category) => ({
      category,
      skuCount: products.filter((p) => p.category === category.name).length,
    }));

    const filtered = mapped.filter(({ category }) => {
      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query);
      const matchesStatus =
        selectedStatus === 'all' ||
        (selectedStatus === 'active' ? category.isActive : !category.isActive);
      return matchesSearch && matchesStatus;
    });

    return filtered.sort((a, b) => {
      const comparison =
        sortField === 'skuCount'
          ? a.skuCount - b.skuCount
          : a.category.name.localeCompare(b.category.name);
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [categories, products, searchQuery, externalSearch, selectedStatus, sortField, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="bg-white border border-doff-border rounded-lg flex flex-col shadow-md">
      <AdminCategoryToolbar
        totalCount={categories.length}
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
        onAddCategory={() => {
          setEditingCategory(null);
          setIsModalOpen(true);
        }}
      />

      <AdminCategoryTable
        items={paginatedRows}
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={handleSort}
        onEdit={(category) => {
          setEditingCategory(category);
          setIsModalOpen(true);
        }}
        onDelete={(item, skuCount) => setDeleteTarget({ item, skuCount })}
      />

      <AdminDatatablePagination
        filteredCount={filteredRows.length}
        currentPage={safePage}
        pageSize={pageSize}
        itemLabel="kategori"
        onPageChange={setCurrentPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      <AdminCategoryFormModal
        isOpen={isModalOpen}
        editingCategory={editingCategory}
        onClose={() => setIsModalOpen(false)}
        onSave={onSaveCategory}
      />

      <AdminDeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Konfirmasi Hapus Kategori"
        targetName={deleteTarget?.item.name || ''}
        warningDetail={
          deleteTarget && deleteTarget.skuCount > 0
            ? `Peringatan: Masih terdapat ${deleteTarget.skuCount} SKU produk yang memakai kategori ini.`
            : 'Kategori yang dihapus akan hilang dari daftar master dan pilihan filter katalog.'
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          onDeleteCategory(deleteTarget.item.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
