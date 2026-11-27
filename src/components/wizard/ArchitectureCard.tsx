import React from 'react';

interface ArchitectureCardProps {
  icon: React.ReactNode;
  iconWrapperClassName: string;
  title: string;
  description: string;
  footerText: string;
  dotColorClassName: string;
}

export const ArchitectureCard: React.FC<ArchitectureCardProps> = ({
  icon,
  iconWrapperClassName,
  title,
  description,
  footerText,
  dotColorClassName,
}) => {
  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${iconWrapperClassName}`}
      >
        {icon}
      </div>
      <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{title}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-mono bg-white dark:bg-slate-800 px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
        <span className={`w-2 h-2 rounded-full ${dotColorClassName}`} />
        {footerText}
      </div>
    </div>
  );
};
