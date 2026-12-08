import React from 'react';
import { Inbox } from 'lucide-react';

interface TableStateRowProps {
  colSpan: number;
  loading: boolean;
  loadingText: string;
  emptyTitle?: string;
  emptyText: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  skeletonRows?: number;
}

const SKELETON_WIDTHS = ['w-12', 'w-36', 'w-44', 'w-28', 'w-48', 'w-24'];

export const TableStateRow: React.FC<TableStateRowProps> = ({
  colSpan,
  loading,
  loadingText,
  emptyTitle = 'Sin resultados',
  emptyText,
  emptyIcon,
  emptyAction,
  skeletonRows = 5,
}) => {
  if (loading) {
    return (
      <>
        <tr className="sr-only">
          <td colSpan={colSpan}>
            <div role="status" aria-live="polite">
              {loadingText}
            </div>
          </td>
        </tr>
        {Array.from({ length: skeletonRows }, (_, rowIndex) => (
          <tr key={`skeleton-${rowIndex}`} aria-hidden="true" className="animate-pulse">
            {Array.from({ length: colSpan }, (__, colIndex) => (
              <td key={`skeleton-cell-${rowIndex}-${colIndex}`} className="px-6 py-4">
                <div
                  className={`h-4 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 ${
                    colIndex === colSpan - 1 ? 'ml-auto ' : ''
                  }${SKELETON_WIDTHS[colIndex % SKELETON_WIDTHS.length]}`}
                />
              </td>
            ))}
          </tr>
        ))}
      </>
    );
  }

  return (
    <tr>
      <td colSpan={colSpan} className="px-6 py-14 text-center">
        <div className="max-w-sm mx-auto flex flex-col items-center gap-3">
          <div
            aria-hidden="true"
            className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 flex items-center justify-center ring-1 ring-slate-200/70 dark:ring-slate-700/70"
          >
            {emptyIcon ?? <Inbox className="w-6 h-6" />}
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{emptyTitle}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{emptyText}</p>
          </div>
          {emptyAction && <div className="pt-1">{emptyAction}</div>}
        </div>
      </td>
    </tr>
  );
};
