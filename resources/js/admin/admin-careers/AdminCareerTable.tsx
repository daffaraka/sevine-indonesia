import React from 'react';
import { ExternalLink, Info, MapPin } from 'lucide-react';
import { AdminCareerItem } from '../../types/AdminDashboardTypes';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import { PublicVisibilityBadge } from '../admin-shared/PublicSyncBadge';
import {
  TableDeleteActionButton,
  TableEditActionButton,
  TableViewActionButton,
} from '../admin-shared/TableActionButtons';

export type CareerSortField = 'title' | 'location';

interface AdminCareerTableProps {
  items: AdminCareerItem[];
  sortField: CareerSortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: CareerSortField) => void;
  onToggleStatus: (id: string) => void;
  onPreview: (career: AdminCareerItem) => void;
  onEdit: (career: AdminCareerItem) => void;
  onDelete: (career: AdminCareerItem) => void;
}

export const AdminCareerTable: React.FC<AdminCareerTableProps> = ({
  items,
  sortField,
  sortOrder,
  onSort,
  onToggleStatus,
  onPreview,
  onEdit,
  onDelete,
}) => {
  const getSortSublabel = (field: CareerSortField) => {
    if (sortField !== field) return undefined;
    return sortOrder === 'asc' ? 'Aktif: Naik (A → Z)' : 'Aktif: Turun (Z → A)';
  };

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-doff-subtle/80 text-doff-muted font-mono text-[11px] uppercase tracking-wider border-b border-doff-border">
          <tr>
            <th
              className="p-3 w-[26%] max-w-[260px] font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('title')}
            >
              <AdminTooltip
                content="Klik Posisi & Divisi untuk melakukan sorting"
                sublabel={getSortSublabel('title')}
              >
                <span>
                  Posisi &amp; Divisi{' '}
                  {sortField === 'title' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('location')}
            >
              <AdminTooltip
                content="Klik Lokasi untuk melakukan sorting"
                sublabel={getSortSublabel('location')}
              >
                <span>
                  Lokasi{' '}
                  {sortField === 'location' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Tipe</th>
            <th className="p-3 font-semibold">Tautan Lamaran</th>
            <th className="p-3 font-semibold">
              <AdminTooltip
                content="Klik tombol Aktif/Ditutup untuk mengubah status rekrutmen"
                sublabel="Menandakan apakah posisi masih menerima lamaran"
              >
                <span className="inline-flex items-center gap-1 cursor-help">
                  <span>Status Pekerjaan</span>
                  <Info className="w-3 h-3 text-doff-muted" />
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">
              <AdminTooltip
                content="Status visibilitas lowongan di portal karir publik"
                sublabel="Tayang = tampil di website publik, Arsip = tersembunyi"
              >
                <span className="inline-flex items-center gap-1 cursor-help">
                  <span>Publikasi</span>
                  <Info className="w-3 h-3 text-doff-muted" />
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold text-left">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-doff-border/70 font-mono bg-white">
          {items.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data lowongan yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr
                key={item.id}
                className="transition-colors odd:bg-white even:bg-doff-subtle/60 hover:bg-blue-100/60"
              >
                <td className="p-3 w-[26%] max-w-[260px]">
                  <div className="min-w-0 max-w-[240px] space-y-0.5">
                    <p className="font-sans font-medium text-doff-navy truncate" title={item.title}>
                      {item.title}
                    </p>
                    <span className="inline-block max-w-full truncate px-1.5 py-0.2 rounded-sm text-[10px] font-mono uppercase bg-doff-subtle border border-doff-border text-doff-muted">
                      {item.division}
                    </span>
                  </div>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 font-sans font-medium text-doff-slate">
                    <MapPin className="w-3 h-3 text-doff-terracotta" />
                    {item.location}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-sans font-semibold bg-indigo-100 text-indigo-800 border border-indigo-300">
                    {item.employmentType}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <a
                    href={item.googleFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded shadow-2xs transition-colors"
                  >
                    <span>Google Form</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(item.id)}
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] border font-mono font-medium shadow-2xs cursor-pointer transition-colors ${
                      item.isActive
                        ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                        : 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {item.isActive ? 'Aktif' : 'Ditutup'}
                  </button>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <PublicVisibilityBadge
                    isPublished={item.isActive}
                    publishedLabel="Tayang"
                    hiddenLabel="Arsip"
                    publishedTone="sky"
                  />
                </td>
                <td className="p-3 text-left whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <TableViewActionButton
                      title="Pratinjau Lowongan"
                      ariaLabel={`Pratinjau ${item.title}`}
                      onClick={() => onPreview(item)}
                    />
                    <TableEditActionButton
                      title="Edit Lowongan"
                      ariaLabel={`Edit ${item.title}`}
                      onClick={() => onEdit(item)}
                    />
                    <TableDeleteActionButton
                      title="Hapus Lowongan"
                      ariaLabel={`Hapus ${item.title}`}
                      onClick={() => onDelete(item)}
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
