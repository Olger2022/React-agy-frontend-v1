import React from 'react';
import { NavLink } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

interface SummaryNavCardProps {
  to?: string;
  disabled?: boolean;
  icon: React.ReactNode;
  iconWrapperClassName: string;
  title: string;
  description: string;
  linkLabel?: string;
  linkClassName?: string;
  cardHoverClassName?: string;
}

export const SummaryNavCard: React.FC<SummaryNavCardProps> = ({
  to,
  disabled = false,
  icon,
  iconWrapperClassName,
  title,
  description,
  linkLabel,
  linkClassName = 'text-indigo-600 dark:text-indigo-400',
  cardHoverClassName = 'hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/20',
}) => {
  if (disabled || !to) {
    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col justify-between opacity-70">
        <div>
          <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-3">
            {icon}
          </div>
          <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">{title}</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
        </div>
      </div>
    );
  }

  return (
    <NavLink
      to={to}
      className={`p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 ${cardHoverClassName} transition-all flex flex-col justify-between group shadow-xs`}
    >
      <div>
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-105 transition-transform ${iconWrapperClassName}`}
        >
          {icon}
        </div>
        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
      </div>
      {linkLabel && (
        <div className={`mt-4 flex items-center gap-1 text-xs font-semibold ${linkClassName}`}>
          <span>{linkLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
      )}
    </NavLink>
  );
};
