import React from 'react';
import { SearchInput } from '../SearchInput';

interface TableToolbarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  focusColor?: 'indigo' | 'amber';
  compact?: boolean;
  summaryText: React.ReactNode;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  focusColor = 'indigo',
  compact = false,
  summaryText,
}) => {
  return (
    <div
      className={
        compact
          ? 'flex items-center justify-between gap-4 mb-4'
          : 'p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4'
      }
    >
      <SearchInput
        value={searchTerm}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        focusColor={focusColor}
        className={compact ? 'max-w-sm' : ''}
      />
      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{summaryText}</div>
    </div>
  );
};
