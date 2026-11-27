import React from 'react';

interface SessionInfoItemProps {
  label: string;
  children: React.ReactNode;
}

export const SessionInfoItem: React.FC<SessionInfoItemProps> = ({ label, children }) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
      <span className="text-xs text-slate-400 dark:text-slate-500 block">{label}</span>
      {children}
    </div>
  );
};
