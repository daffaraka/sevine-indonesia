import React from 'react';
import { Search } from 'lucide-react';
import { AdminButton } from '../admin-datatable/AdminButton';
import { PublicSectionLink } from '../admin-shared/PublicSyncBadge';

interface AdminCareerToolbarProps {
  totalCount: number;
  searchQuery: string;
  locationFilter: string;
  statusFilter: 'all' | 'active' | 'closed';
  onSearchChange: (query: string) => void;
  onLocationChange: (location: string) => void;
  onStatusChange: (status: 'all' | 'active' | 'closed') => void;
  onAddCareer: () => void;
}

export const AdminCareerToolbar: React.FC<AdminCareerToolbarProps> = ({
  totalCount,
  searchQuery,
  locationFilter,
  statusFilter,
  onSearchChange,
  onLocationChange,
  onStatusChange,
  onAddCareer,
}) => {
  return (
    <div className="p-4 border-b border-doff-border space-y-3 bg-white rounded-t-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-doff-navy">
            Manajemen Lowongan Kerja &amp; Tautan Google Form
          </h2>
          <p className="text-xs text-doff-muted font-mono">
            Total {totalCount} posisi lowongan terdaftar pada state aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PublicSectionLink href="/#contact" label="Portal Publik" />
          <AdminButton variant="primary" onClick={onAddCareer}>
            + Tambah Lowongan
          </AdminButton>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari posisi atau divisi..."
            className="w-full bg-white border border-doff-border rounded-sm px-3 py-1.5 pl-8 text-xs text-doff-navy placeholder-doff-muted focus:outline-none focus:border-doff-navy focus:ring-1 focus:ring-doff-navy shadow-sm"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-doff-muted" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
            aria-label="Filter Lokasi Lowongan"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Lokasi</option>
            <option value="Ngawi">Ngawi</option>
            <option value="Malang">Malang</option>
            <option value="Remote">Remote</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusChange(e.target.value as 'all' | 'active' | 'closed')
            }
            aria-label="Filter Status Lowongan"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="closed">Ditutup</option>
          </select>
        </div>
      </div>
    </div>
  );
};
