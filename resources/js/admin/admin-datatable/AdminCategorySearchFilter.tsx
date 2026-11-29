import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { AdminCategoryItem } from '../../types/AdminDashboardTypes';

interface AdminCategorySearchFilterProps {
  categories: AdminCategoryItem[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const AdminCategorySearchFilter: React.FC<AdminCategorySearchFilterProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories.filter((cat) => cat.name.toLowerCase().includes(normalizedQuery));
  }, [categories, normalizedQuery]);

  const showAllOption =
    normalizedQuery.length === 0 || 'semua kategori'.includes(normalizedQuery);

  const handleSelect = (category: string) => {
    onCategoryChange(category);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Filter Kategori"
        className="inline-flex items-center justify-between gap-2 min-w-[170px] max-w-[240px] bg-white border border-doff-border rounded-md px-2.5 py-1.5 text-xs text-doff-navy hover:border-doff-navy/50 focus:outline-none focus:border-doff-navy cursor-pointer shadow-sm"
      >
        <span className="truncate font-mono">
          {selectedCategory === 'all' ? 'Semua Kategori' : selectedCategory}
        </span>
        <span className="inline-flex items-center gap-1 shrink-0">
          {selectedCategory !== 'all' && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Reset filter kategori"
              onClick={(e) => {
                e.stopPropagation();
                handleSelect('all');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  handleSelect('all');
                }
              }}
              className="p-0.5 rounded-sm hover:bg-doff-subtle text-doff-muted hover:text-doff-navy"
            >
              <X className="w-3 h-3" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-doff-muted transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 z-30 mt-1.5 w-64 bg-white border border-doff-border rounded-md shadow-lg overflow-hidden">
          <div className="p-2 border-b border-doff-border bg-doff-subtle/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-doff-muted pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kategori..."
                className="w-full bg-white border border-doff-border rounded pl-8 pr-7 py-1.5 text-xs font-sans text-doff-navy placeholder-doff-muted focus:outline-none focus:border-doff-navy"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian kategori"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-doff-muted hover:text-doff-navy cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <ul role="listbox" className="max-h-56 overflow-y-auto py-1 text-xs font-sans">
            {showAllOption && (
              <li>
                <button
                  type="button"
                  onClick={() => handleSelect('all')}
                  className={`w-full text-left px-3 py-2 transition-colors cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-doff-navy text-white font-semibold hover:bg-doff-navydark'
                      : 'text-doff-navy hover:bg-blue-50 hover:text-doff-navy hover:font-medium focus:bg-blue-50 focus:outline-none'
                  }`}
                >
                  Semua Kategori
                </button>
              </li>
            )}

            {filteredCategories.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(cat.name)}
                    className={`w-full text-left px-3 py-2 transition-colors cursor-pointer truncate ${
                      isSelected
                        ? 'bg-doff-navy text-white font-semibold hover:bg-doff-navydark'
                        : 'text-doff-navy hover:bg-blue-50 hover:text-doff-navy hover:font-medium focus:bg-blue-50 focus:outline-none'
                    }`}
                  >
                    {cat.name}
                  </button>
                </li>
              );
            })}

            {!showAllOption && filteredCategories.length === 0 && (
              <li className="px-3 py-3 text-center text-doff-muted">
                Kategori tidak ditemukan
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
