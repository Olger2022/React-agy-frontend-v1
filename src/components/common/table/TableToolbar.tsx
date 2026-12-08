import React from 'react';
import { SearchInput } from '../SearchInput';

interface TableToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  focusColor?: 'indigo' | 'amber';
  summaryText: React.ReactNode;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  focusColor = 'indigo',
  summaryText,
}) => {
  return (
    <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/90 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
      <SearchInput
        value={searchTerm}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        focusColor={focusColor}
      />
      <div
        aria-live="polite"
        className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 text-xs text-slate-600 dark:text-slate-300 font-medium"
      >
        {summaryText}
      </div>
    </div>
  );
};
