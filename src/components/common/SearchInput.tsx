import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  focusColor?: 'indigo' | 'amber';
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = 'Buscar…',
  ariaLabel,
  focusColor = 'indigo',
  className = '',
}) => {
  const focusRing =
    focusColor === 'amber'
      ? 'focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20'
      : 'focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-indigo-500/20';

  return (
    <div className={`relative flex-1 max-w-md group ${className}`}>
      <Search
        aria-hidden="true"
        className="w-4 h-4 text-slate-400 dark:text-slate-500 group-focus-within:text-slate-600 dark:group-focus-within:text-slate-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
      />
      <input
        type="search"
        name="search"
        autoComplete="off"
        spellCheck={false}
        aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full pl-10 ${value ? 'pr-9' : 'pr-3.5'} py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-4 ${focusRing} bg-slate-50/70 dark:bg-slate-800/70 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-[border-color,box-shadow,background-color] duration-150 shadow-2xs [&::-webkit-search-cancel-button]:hidden`}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
