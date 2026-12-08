import React from 'react';

interface BasePaginationButtonProps {
  onClick: () => void;
  disabled?: boolean;
  ariaLabel: string;
  children: React.ReactNode;
}

interface PaginationPageButtonProps extends BasePaginationButtonProps {
  active?: boolean;
}

interface PaginationNavButtonProps extends BasePaginationButtonProps {
  title: string;
}

export const PaginationPageButton: React.FC<PaginationPageButtonProps> = ({
  onClick,
  disabled = false,
  active = false,
  ariaLabel,
  children,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      aria-label={ariaLabel}
      className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-medium tabular-nums transition-[background-color,color,border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer disabled:cursor-not-allowed ${
        active
          ? 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-xs font-semibold'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent'
      }`}
    >
      {children}
    </button>
  );
};

export const PaginationNavButton: React.FC<PaginationNavButtonProps> = ({
  onClick,
  disabled = false,
  title,
  ariaLabel,
  children,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-[background-color,color,border-color,opacity] duration-150"
    >
      {children}
    </button>
  );
};
