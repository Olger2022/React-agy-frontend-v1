import React from 'react';

export type BadgeVariant = 'indigo' | 'amber' | 'emerald' | 'slate';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  indigo:
    'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  amber:
    'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  emerald:
    'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  slate:
    'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'indigo',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded font-semibold border ${BADGE_VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
