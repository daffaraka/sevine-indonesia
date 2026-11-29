import React from 'react';
import { Images, MapPin } from 'lucide-react';
import { AdminEventItem } from '../../types/AdminDashboardTypes';
import { AdminTooltip } from '../admin-shared/AdminTooltip';
import {
  TableDeleteActionButton,
  TableEditActionButton,
  TableViewActionButton,
} from '../admin-shared/TableActionButtons';

export type EventSortField = 'title' | 'year';

interface AdminEventsTableProps {
  items: AdminEventItem[];
  sortField: EventSortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: EventSortField) => void;
  onPreview: (event: AdminEventItem) => void;
  onEdit: (event: AdminEventItem) => void;
  onDelete: (event: AdminEventItem) => void;
}

export const AdminEventsTable: React.FC<AdminEventsTableProps> = ({
  items,
  sortField,
  sortOrder,
  onSort,
  onPreview,
  onEdit,
  onDelete,
}) => {
  const getSortSublabel = (field: EventSortField) => {
    if (sortField !== field) return undefined;
    return sortOrder === 'asc' ? 'Aktif: Naik (A → Z)' : 'Aktif: Turun (Z → A)';
  };

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full text-left text-xs">
        <thead className="bg-doff-subtle/80 text-doff-muted font-mono text-[11px] uppercase tracking-wider border-b border-doff-border">
          <tr>
            <th className="p-3 font-semibold w-16">Cover</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('title')}
            >
              <AdminTooltip
                content="Klik Nama Pameran / Event untuk melakukan sorting"
                sublabel={getSortSublabel('title')}
              >
                <span>
                  Nama Pameran / Event{' '}
                  {sortField === 'title' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Lokasi</th>
            <th
              className="p-3 font-semibold cursor-pointer hover:text-doff-navy hover:bg-doff-subtle transition-colors select-none"
              onClick={() => onSort('year')}
            >
              <AdminTooltip
                content="Klik Tahun / Label untuk melakukan sorting"
                sublabel={getSortSublabel('year')}
              >
                <span>
                  Tahun / Label{' '}
                  {sortField === 'year' ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                </span>
              </AdminTooltip>
            </th>
            <th className="p-3 font-semibold">Galeri</th>
            <th className="p-3 font-semibold text-left">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-doff-border/70 font-mono bg-white">
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="p-8 text-center text-doff-muted font-sans">
                Tidak ada data event yang sesuai kriteria filter.
              </td>
            </tr>
          ) : (
            items.map((evt) => (
              <tr
                key={evt.id}
                className="transition-colors odd:bg-white even:bg-doff-subtle/60 hover:bg-blue-100/60"
              >
                <td className="p-3 w-16">
                  <img
                    src={evt.images[0]}
                    alt={evt.title}
                    className="w-12 h-10 object-cover rounded border border-doff-border shadow-2xs"
                  />
                </td>
                <td className="p-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-sans font-medium text-doff-navy">{evt.title}</p>
                    <p className="text-[11px] font-sans text-doff-muted max-w-xs truncate">
                      {evt.description}
                    </p>
                  </div>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 font-sans text-doff-slate">
                    <MapPin className="w-3 h-3 text-doff-terracotta" />
                    <span>{evt.location}</span>
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-indigo-100 text-indigo-800 border border-indigo-300 shadow-2xs">
                    {evt.year}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onPreview(evt)}
                    className="inline-flex items-center gap-1 text-[10px] font-mono font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded shadow-2xs cursor-pointer transition-colors"
                  >
                    <Images className="w-3 h-3" />
                    <span>{evt.images.length} Foto</span>
                  </button>
                </td>
                <td className="p-3 text-left whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <TableViewActionButton
                      title="Lihat Galeri Event"
                      ariaLabel={`Lihat galeri ${evt.title}`}
                      onClick={() => onPreview(evt)}
                    />
                    <TableEditActionButton
                      title="Edit Event"
                      ariaLabel={`Edit ${evt.title}`}
                      onClick={() => onEdit(evt)}
                    />
                    <TableDeleteActionButton
                      title="Hapus Event"
                      ariaLabel={`Hapus ${evt.title}`}
                      onClick={() => onDelete(evt)}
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
