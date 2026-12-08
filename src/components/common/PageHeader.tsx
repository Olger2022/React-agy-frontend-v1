import React from 'react';

interface PageHeaderProps {
  icon: React.ReactNode;
  iconWrapperClassName?: string;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  icon,
  iconWrapperClassName = 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400',
  title,
  subtitle,
  badge,
  actions,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/70 dark:border-slate-800/70">
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          aria-hidden="true"
          className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-inset ring-black/5 dark:ring-white/10 shadow-2xs ${iconWrapperClassName}`}
        >
          {icon}
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              {title}
            </h1>
            {badge}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
};
