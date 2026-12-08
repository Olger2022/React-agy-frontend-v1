import React from 'react';

export interface TextAreaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  ref?: React.Ref<HTMLTextAreaElement>;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  focusColor?: 'indigo' | 'amber';
}

export const TextArea: React.FC<TextAreaProps> = ({
  ref,
  value,
  onChange,
  hasError = false,
  focusColor = 'indigo',
  className = '',
  rows = 3,
  ...rest
}) => {
  const focusRing =
    focusColor === 'amber'
      ? 'focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20'
      : 'focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-indigo-500/20';

  return (
    <textarea
      ref={ref}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={hasError || undefined}
      className={`w-full px-3.5 py-2.5 text-sm rounded-xl border resize-y transition-[border-color,box-shadow,background-color] duration-150 ${
        hasError
          ? 'border-rose-400 dark:border-rose-600 focus:border-rose-500 focus:ring-rose-500/20'
          : `border-slate-200 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 ${focusRing}`
      } focus:outline-none focus:ring-4 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs ${className}`}
      {...rest}
    />
  );
};
