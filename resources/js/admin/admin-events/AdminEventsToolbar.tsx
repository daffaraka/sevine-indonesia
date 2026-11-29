import React from 'react';
import { Search } from 'lucide-react';
import { AdminButton } from '../admin-datatable/AdminButton';
import { PublicSectionLink } from '../admin-shared/PublicSyncBadge';

interface AdminEventsToolbarProps {
  totalCount: number;
  years: string[];
  searchQuery: string;
  yearFilter: string;
  onSearchChange: (query: string) => void;
  onYearChange: (year: string) => void;
  onAddEvent: () => void;
}

export const AdminEventsToolbar: React.FC<AdminEventsToolbarProps> = ({
  totalCount,
  years,
  searchQuery,
  yearFilter,
  onSearchChange,
  onYearChange,
  onAddEvent,
}) => {
  return (
    <div className="p-4 border-b border-doff-border space-y-3 bg-white rounded-t-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-doff-navy">
            Manajemen Dokumentasi Pameran &amp; Offline Events
          </h2>
          <p className="text-xs text-doff-muted font-mono">
            Total {totalCount} dokumentasi event terdaftar pada state aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PublicSectionLink href="/#events" label="Galeri Publik" />
          <AdminButton variant="primary" onClick={onAddEvent}>
            + Tambah Event
          </AdminButton>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama event, kota, atau deskripsi..."
            className="w-full bg-white border border-doff-border rounded-sm px-3 py-1.5 pl-8 text-xs text-doff-navy placeholder-doff-muted focus:outline-none focus:border-doff-navy focus:ring-1 focus:ring-doff-navy shadow-sm"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-doff-muted" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={yearFilter}
            onChange={(e) => onYearChange(e.target.value)}
            aria-label="Filter Tahun Event"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Tahun</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
