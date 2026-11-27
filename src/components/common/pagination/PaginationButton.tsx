import React from 'react';

interface PaginationButtonProps {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  title?: string;
  ariaLabel: string;
  children: React.ReactNode;
}

export const PaginationButton: React.FC<PaginationButtonProps> = ({
  onClick,
  disabled = false,
  active = false,
  title,
  ariaLabel,
  children,
}) => {
  const isNumber = title === undefined;

  if (isNumber) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-current={active ? 'page' : undefined}
        aria-label={ariaLabel}
        className={`min-w-8 h-8 px-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer disabled:cursor-not-allowed ${
          active
            ? 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-xs font-semibold'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white border border-transparent'
        }`}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
    >
      {children}
    </button>
  );
};
