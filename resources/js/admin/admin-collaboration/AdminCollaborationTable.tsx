import React from 'react';
import { AdminPartnerItem } from '../../types/AdminDashboardTypes';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import { PublicVisibilityBadge } from '../admin-shared/PublicSyncBadge';
import {
  TableDeleteActionButton,
  TableEditActionButton,
} from '../admin-shared/TableActionButtons';

export type CollaborationSortField = 'name' | 'categoryLabel';

interface AdminCollaborationTableProps {
  items: AdminPartnerItem[];
  sortField: CollaborationSortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: CollaborationSortField) => void;
  onEdit: (partner: AdminPartnerItem) => void;
  onDelete: (partner: AdminPartnerItem) => void;
}

export const AdminCollaborationTable: React.FC<AdminCollaborationTableProps> = ({
  items,
  sortField,
  sortOrder,
  onSort,
  onEdit,
  onDelete,
}) => {
  const getSortSublabel = (field: CollaborationSortField) => {
    if (sortField !== field) return undefined;
    return sortOrder === 'asc' ? 'Aktif: Naik (A → Z)' : 'Aktif: Turun (Z → A)';
  };

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-doff-subtle/80 text-doff-muted font-mono text-[11px] uppercase tracking-wider border-b border-doff-border">
          <tr>
            <th className="p-3 font-semibold w-16">Logo</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('name')}
            >
              <AdminTooltip
                content="Klik Nama Brand / Instansi untuk melakukan sorting"
                sublabel={getSortSublabel('name')}
              >
                <span>
                  Nama Brand / Instansi{' '}
                  {sortField === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('categoryLabel')}
            >
              <AdminTooltip
                content="Klik Sektor untuk melakukan sorting"
                sublabel={getSortSublabel('categoryLabel')}
              >
                <span>
                  Sektor{' '}
                  {sortField === 'categoryLabel' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Lingkup Proyek</th>
            <th className="p-3 font-semibold">Status</th>
            <th className="p-3 font-semibold text-left">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-doff-border/70 font-mono bg-white">
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data mitra yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map((partner) => (
              <tr
                key={partner.id}
                className="transition-colors odd:bg-white even:bg-doff-subtle/60 hover:bg-blue-100/60"
              >
                <td className="p-3 w-16">
                  <div className="w-10 h-10 rounded bg-white border border-doff-border flex items-center justify-center p-1 shadow-2xs">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="font-sans font-medium text-doff-navy">
                    {partner.name}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center capitalize px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-indigo-100 text-indigo-800 border border-indigo-300">
                    {partner.categoryLabel}
                  </span>
                </td>
                <td className="p-3 font-sans text-doff-slate">{partner.role}</td>
                <td className="p-3 whitespace-nowrap">
                  <div className="flex flex-col items-start gap-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] border font-mono font-medium shadow-2xs ${
                        partner.status === 'Mitra Aktif'
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                          : 'text-doff-muted bg-doff-subtle border-doff-border'
                      }`}
                    >
                      {partner.status}
                    </span>
                    <PublicVisibilityBadge
                      isPublished={partner.status === 'Mitra Aktif'}
                      publishedLabel="Tampil di Carousel"
                      hiddenLabel="Disembunyikan"
                    />
                  </div>
                </td>
                <td className="p-3 text-left whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <TableEditActionButton
                      title="Edit Mitra"
                      ariaLabel={`Edit ${partner.name}`}
                      onClick={() => onEdit(partner)}
                    />
                    <TableDeleteActionButton
                      title="Hapus Mitra"
                      ariaLabel={`Hapus ${partner.name}`}
                      onClick={() => onDelete(partner)}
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
