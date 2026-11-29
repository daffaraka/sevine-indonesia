import React from 'react';
import { AdminCategoryItem } from '../../types/AdminDashboardTypes';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import { PublicVisibilityBadge } from '../admin-shared/PublicSyncBadge';
import {
  TableDeleteActionButton,
  TableEditActionButton,
} from '../admin-shared/TableActionButtons';

export interface CategoryTableRowItem {
  category: AdminCategoryItem;
  skuCount: number;
}

export type CategorySortField = 'name' | 'skuCount';

interface AdminCategoryTableProps {
  items: CategoryTableRowItem[];
  sortField: CategorySortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: CategorySortField) => void;
  onEdit: (category: AdminCategoryItem) => void;
  onDelete: (category: AdminCategoryItem, skuCount: number) => void;
}

export const AdminCategoryTable: React.FC<AdminCategoryTableProps> = ({
  items,
  sortField,
  sortOrder,
  onSort,
  onEdit,
  onDelete,
}) => {
  const getSortSublabel = (field: CategorySortField) => {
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
                content="Klik Nama Kategori untuk melakukan sorting"
                sublabel={getSortSublabel('name')}
              >
                <span>
                  Nama Kategori{' '}
                  {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Deskripsi</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('skuCount')}
            >
              <AdminTooltip
                content="Klik Produk Terkait untuk melakukan sorting"
                sublabel={getSortSublabel('skuCount')}
              >
                <span>
                  Produk Terkait{' '}
                  {sortField === 'skuCount' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Status</th>
            <th className="p-3 font-semibold text-left">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-doff-border/70 font-mono bg-white">
          {items.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data kategori yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map(({ category, skuCount }) => (
              <tr
                key={category.id}
                className="transition-colors odd:bg-white even:bg-doff-subtle/60 hover:bg-blue-100/60"
              >
                <td className="p-3 whitespace-nowrap">
                  <span className="font-sans font-medium text-doff-navy">
                    {category.name}
                  </span>
                </td>
                <td className="p-3 font-sans text-doff-slate max-w-md">
                  {category.description}
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-indigo-100 text-indigo-800 border border-indigo-300 shadow-2xs">
                    {skuCount} SKU
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <PublicVisibilityBadge
                    isPublished={category.isActive}
                    publishedLabel="Aktif di Katalog"
                    hiddenLabel="Nonaktif"
                  />
                </td>
                <td className="p-3 text-left whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <TableEditActionButton
                      title="Edit Kategori"
                      ariaLabel={`Edit ${category.name}`}
                      onClick={() => onEdit(category)}
                    />
                    <TableDeleteActionButton
                      title="Hapus Kategori"
                      ariaLabel={`Hapus ${category.name}`}
                      onClick={() => onDelete(category, skuCount)}
                    />
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
