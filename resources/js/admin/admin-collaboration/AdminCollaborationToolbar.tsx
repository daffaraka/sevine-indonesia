import React from 'react';
import { Search } from 'lucide-react';
import { AdminButton } from '../admin-datatable/AdminButton';
import { PublicSectionLink } from '../admin-shared/PublicSyncBadge';

interface AdminCollaborationToolbarProps {
  totalCount: number;
  sectors: string[];
  searchQuery: string;
  sectorFilter: string;
  statusFilter: string;
  onSearchChange: (query: string) => void;
  onSectorChange: (sector: string) => void;
  onStatusChange: (status: string) => void;
  onAddPartner: () => void;
}

export const AdminCollaborationToolbar: React.FC<AdminCollaborationToolbarProps> = ({
  totalCount,
  sectors,
  searchQuery,
  sectorFilter,
  statusFilter,
  onSearchChange,
  onSectorChange,
  onStatusChange,
  onAddPartner,
}) => {
  return (
    <div className="p-4 border-b border-doff-border space-y-3 bg-white rounded-t-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-doff-navy">
            Manajemen Mitra Kolaborasi &amp; Klien B2B
          </h2>
          <p className="text-xs text-doff-muted font-mono">
            Total {totalCount} mitra kolaborasi terdaftar pada state aktif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PublicSectionLink href="/#partners" label="Mitra Publik" />
          <AdminButton variant="primary" onClick={onAddPartner}>
            + Tambah Mitra
          </AdminButton>
        </div>
      </div>

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama mitra, sektor, atau lingkup..."
            className="w-full bg-white border border-doff-border rounded-sm px-3 py-1.5 pl-8 text-xs text-doff-navy placeholder-doff-muted focus:outline-none focus:border-doff-navy focus:ring-1 focus:ring-doff-navy shadow-sm"
          />
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-doff-muted" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sectorFilter}
            onChange={(e) => onSectorChange(e.target.value)}
            aria-label="Filter Sektor Mitra"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Sektor</option>
            {sectors.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter Status Mitra"
            className="bg-white border border-doff-border rounded-sm px-2.5 py-1.5 text-xs text-doff-navy focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
          >
            <option value="all">Semua Status</option>
            <option value="Mitra Aktif">Mitra Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>
    </div>
  );
};
