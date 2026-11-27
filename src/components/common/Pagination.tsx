import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { PageSizeSelector } from './pagination/PageSizeSelector';
import { PaginationButton } from './pagination/PaginationButton';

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

  const from = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const to = Math.min((currentPage + 1) * pageSize, totalElements);

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    const pages: (number | 'ellipsis')[] = [];
    const showLeftEllipsis = currentPage > 3;
    const showRightEllipsis = currentPage < totalPages - 4;

    pages.push(0);

    if (showLeftEllipsis) {
      pages.push('ellipsis');
    }

    const start = Math.max(1, currentPage - 1);
    const end = Math.min(totalPages - 2, currentPage + 1);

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
        <span className="font-medium text-slate-500 dark:text-slate-400">
          Mostrando <strong className="text-slate-800 dark:text-slate-100">{from}</strong> a{' '}
          <strong className="text-slate-800 dark:text-slate-100">{to}</strong> de{' '}
          <strong className="text-slate-800 dark:text-slate-100">{totalElements}</strong> registros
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

      <div className="flex items-center gap-1 self-center sm:self-auto">
        <PaginationButton
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0 || loading}
          title="Primera página"
          ariaLabel="Primera página"
        >
          <ChevronsLeft className="w-4 h-4" />
        </PaginationButton>

        <PaginationButton
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0 || loading}
          title="Página anterior"
          ariaLabel="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </PaginationButton>

        <div className="flex items-center gap-1 mx-1">
          {pageNumbers.map((p, idx) => {
            if (p === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 py-1 text-slate-400 dark:text-slate-500 select-none font-mono text-xs"
                >
                  ...
                </span>
              );
            }

            return (
              <PaginationButton
                key={p}
                onClick={() => onPageChange(p)}
                disabled={loading}
                active={p === currentPage}
                ariaLabel={`Página ${p + 1}`}
              >
                {p + 1}
              </PaginationButton>
            );
          })}
        </div>

        <PaginationButton
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1 || loading}
          title="Página siguiente"
          ariaLabel="Página siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </PaginationButton>

        <PaginationButton
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage >= totalPages - 1 || loading}
          title="Última página"
          ariaLabel="Última página"
        >
          <ChevronsRight className="w-4 h-4" />
        </PaginationButton>
      </div>
    </div>
  );
};
