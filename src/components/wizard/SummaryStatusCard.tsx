import React from 'react';

interface SummaryStatusCardProps {
  label: string;
  value: string;
  detail: string;
  indicator: React.ReactNode;
}

export const SummaryStatusCard: React.FC<SummaryStatusCardProps> = ({
  label,
  value,
  detail,
  indicator,
}) => {
  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        {indicator}
      </div>
      <p className="font-bold text-slate-900 dark:text-white text-sm">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{detail}</p>
    </div>
  );
};
