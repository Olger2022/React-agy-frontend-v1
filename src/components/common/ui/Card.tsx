import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 shadow-sm shadow-slate-900/[0.03] dark:shadow-black/20 transition-[border-color,box-shadow,background-color] duration-200 ${className}`}
    >
      {children}
    </div>
  );
};
