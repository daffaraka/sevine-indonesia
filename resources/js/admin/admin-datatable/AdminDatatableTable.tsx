import React from 'react';
import { AdminProductItem } from '../../types/AdminDashboardTypes';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import { AdminDatatableTableRow } from './AdminDatatableTableRow';

interface AdminDatatableTableProps {
  items: AdminProductItem[];
  selectedIds: Set<number>;
  sortField: 'sku' | 'name' | 'capacity';
  sortOrder: 'asc' | 'desc';
  onSort: (field: 'sku' | 'name' | 'capacity') => void;
  onToggleSelectAll: (checked: boolean) => void;
  onToggleSelect: (id: number, checked: boolean) => void;
  onEdit: (item: AdminProductItem) => void;
  onDelete: (item: AdminProductItem) => void;
}

export const AdminDatatableTable: React.FC<AdminDatatableTableProps> = ({
  items,
  selectedIds,
  sortField,
  sortOrder,
  onSort,
  onToggleSelectAll,
  onToggleSelect,
  onEdit,
  onDelete,
}) => {
  const isAllSelected = items.length > 0 && items.every((item) => selectedIds.has(item.id));

  const getSortSublabel = (field: 'sku' | 'name' | 'capacity') => {
    if (sortField !== field) return undefined;
    return sortOrder === 'asc' ? 'Aktif: Naik (A → Z)' : 'Aktif: Turun (Z → A)';
  };

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-doff-subtle/80 text-doff-muted font-mono text-[11px] uppercase tracking-wider border-b border-doff-border">
          <tr>
            <th className="p-3 w-10 text-center">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={(e) => onToggleSelectAll(e.target.checked)}
                className="rounded-sm border-doff-border text-doff-navy focus:ring-0 focus:ring-offset-0 cursor-pointer"
                aria-label="Pilih Semua Baris"
              />
            </th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('sku')}
            >
              <AdminTooltip
                content="Klik SKU & Kategori untuk melakukan sorting"
                sublabel={getSortSublabel('sku')}
              >
                <span>
                  SKU &amp; Kategori {sortField === 'sku' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('name')}
            >
              <AdminTooltip
                content="Klik Model & Brand untuk melakukan sorting"
                sublabel={getSortSublabel('name')}
              >
                <span>
                  Model &amp; Brand {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Swatch Warna</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('capacity')}
            >
              <AdminTooltip
                content="Klik Output Pabrik untuk melakukan sorting"
                sublabel={getSortSublabel('capacity')}
              >
                <span>
                  Output Pabrik{' '}
                  {sortField === 'capacity' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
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
              <td colSpan={7} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data produk yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <AdminDatatableTableRow
                key={item.id}
                item={item}
                isSelected={selectedIds.has(item.id)}
                onToggleSelect={onToggleSelect}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
