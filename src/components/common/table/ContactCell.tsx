import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ContactCellProps {
  icon: LucideIcon;
  value?: string | null;
  compact?: boolean;
  emptyFallback?: React.ReactNode;
}

export const ContactCell: React.FC<ContactCellProps> = ({
  icon: Icon,
  value,
  compact = false,
  emptyFallback,
}) => {
  if (!value) {
    return <>{emptyFallback ?? null}</>;
  }

  if (compact) {
    return <span className="text-xs text-slate-600 dark:text-slate-300">{value}</span>;
  }

  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
      <Icon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
      <span>{value}</span>
    </div>
  );
};
