import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { PageSizeSelector } from './pagination/PageSizeSelector';
import { PaginationNavButton, PaginationPageButton } from './pagination/PaginationButton';

const NUMBER_FORMAT = new Intl.NumberFormat('es');

export interface PaginationProps {
  currentPage: number; // 0-based
  totalPages: number;
  totalElements: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  loading?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  pageSizeOptions = [5, 10, 20, 50],
  onPageChange,
  onPageSizeChange,
  loading = false,
}) => {
  if (totalElements === 0 && totalPages <= 1) {
    return null;
  }

  const maxPageIndex = Math.max(0, totalPages - 1);
  const safeCurrentPage = Math.min(Math.max(0, currentPage), maxPageIndex);
  const from = totalElements === 0 ? 0 : Math.min(safeCurrentPage * pageSize + 1, totalElements);
  const to = totalElements === 0 ? 0 : Math.min((safeCurrentPage + 1) * pageSize, totalElements);

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    const pages: (number | 'ellipsis')[] = [];
    const showLeftEllipsis = safeCurrentPage > 3;
    const showRightEllipsis = safeCurrentPage < totalPages - 4;

    pages.push(0);

    if (showLeftEllipsis) {
      pages.push('ellipsis');
    }

    const start = Math.max(1, safeCurrentPage - 1);
    const end = Math.min(totalPages - 2, safeCurrentPage + 1);

    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }

    if (showRightEllipsis) {
      pages.push('ellipsis');
    }

    if (!pages.includes(totalPages - 1)) {
      pages.push(totalPages - 1);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 transition-colors">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          Mostrando{' '}
          <strong className="text-slate-800 dark:text-slate-100">
            {NUMBER_FORMAT.format(from)}
          </strong>{' '}
          a{' '}
          <strong className="text-slate-800 dark:text-slate-100">
            {NUMBER_FORMAT.format(to)}
          </strong>{' '}
          de{' '}
          <strong className="text-slate-800 dark:text-slate-100">
            {NUMBER_FORMAT.format(totalElements)}
          </strong>{' '}
          registros
        </span>

        {onPageSizeChange && (
          <PageSizeSelector
            pageSize={pageSize}
            options={pageSizeOptions}
            loading={loading}
            onChange={onPageSizeChange}
          />
        )}
      </div>

      <nav
        aria-label="Paginación"
        className="flex items-center gap-1 self-center sm:self-auto"
      >
        <PaginationNavButton
          onClick={() => onPageChange(0)}
          disabled={safeCurrentPage === 0 || loading}
          title="Primera página"
          ariaLabel="Primera página"
        >
          <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
        </PaginationNavButton>

        <PaginationNavButton
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage === 0 || loading}
          title="Página anterior"
          ariaLabel="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </PaginationNavButton>

        <div className="flex items-center gap-1 mx-1">
          {pageNumbers.map((p, idx) => {
            if (p === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  aria-hidden="true"
                  className="px-2 py-1 text-slate-400 dark:text-slate-500 select-none font-mono text-xs"
                >
                  …
                </span>
              );
            }

            return (
              <PaginationPageButton
                key={p}
                onClick={() => onPageChange(p)}
                disabled={loading}
                active={p === safeCurrentPage}
                ariaLabel={`Página ${p + 1}`}
              >
                {p + 1}
              </PaginationPageButton>
            );
          })}
        </div>

        <PaginationNavButton
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage >= maxPageIndex || loading}
          title="Página siguiente"
          ariaLabel="Página siguiente"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </PaginationNavButton>

        <PaginationNavButton
          onClick={() => onPageChange(maxPageIndex)}
          disabled={safeCurrentPage >= maxPageIndex || loading}
          title="Última página"
          ariaLabel="Última página"
        >
          <ChevronsRight className="w-4 h-4" aria-hidden="true" />
        </PaginationNavButton>
      </nav>
    </div>
  );
};
