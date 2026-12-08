import React, { useId } from 'react';

interface PageSizeSelectorProps {
  pageSize: number;
  options: number[];
  loading?: boolean;
  onChange: (size: number) => void;
}

export const PageSizeSelector: React.FC<PageSizeSelectorProps> = ({
  pageSize,
  options,
  loading = false,
  onChange,
}) => {
  const selectId = useId();

  return (
    <div className="flex items-center gap-1.5 ml-0 sm:ml-2 pl-0 sm:pl-3 sm:border-l border-slate-200 dark:border-slate-700">
      <label htmlFor={selectId} className="text-slate-500 dark:text-slate-400 cursor-pointer">
        Filas por pág:
      </label>
      <select
        id={selectId}
        aria-label="Filas por página"
        value={pageSize}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={loading}
        className="px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 font-medium text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
};
