import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  icon?: LucideIcon;
  focusColor?: 'indigo' | 'amber';
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  hasError = false,
  icon: Icon,
  focusColor = 'indigo',
  className = '',
  type = 'text',
  ...rest
}) => {
  const focusRing =
    focusColor === 'amber' ? 'focus:ring-amber-500' : 'focus:ring-indigo-500';

  return (
    <div className="relative">
      {Icon && (
        <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full ${Icon ? 'pl-9 pr-3.5' : 'px-3.5'} py-2 text-sm rounded-xl border ${
          hasError
            ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
            : `border-slate-300 dark:border-slate-700 ${focusRing}`
        } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 ${className}`}
        {...rest}
      />
    </div>
  );
};
