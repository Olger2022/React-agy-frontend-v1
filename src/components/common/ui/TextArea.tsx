import React from 'react';

export interface TextAreaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  focusColor?: 'indigo' | 'amber';
}

export const TextArea: React.FC<TextAreaProps> = ({
  value,
  onChange,
  hasError = false,
  focusColor = 'indigo',
  className = '',
  rows = 3,
  ...rest
}) => {
  const focusRing =
    focusColor === 'amber' ? 'focus:ring-amber-500' : 'focus:ring-indigo-500';

  return (
    <textarea
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-3.5 py-2 text-sm rounded-xl border resize-y ${
        hasError
          ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
          : `border-slate-300 dark:border-slate-700 ${focusRing}`
      } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 ${className}`}
      {...rest}
    />
  );
};
