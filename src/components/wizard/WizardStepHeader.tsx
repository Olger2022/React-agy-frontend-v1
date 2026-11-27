import React from 'react';

interface WizardStepHeaderProps {
  badgeText: string;
  badgeClassName?: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export const WizardStepHeader: React.FC<WizardStepHeaderProps> = ({
  badgeText,
  badgeClassName = 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800',
  title,
  subtitle,
  actions,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClassName}`}>
            {badgeText}
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
};
