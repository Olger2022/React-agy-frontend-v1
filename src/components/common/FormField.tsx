import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  icon?: LucideIcon;
  focusColor?: 'indigo' | 'amber';
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  icon: Icon,
  focusColor = 'indigo',
  className = '',
}) => {
  const focusRing =
    focusColor === 'amber' ? 'focus:ring-amber-500' : 'focus:ring-indigo-500';

  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full ${Icon ? 'pl-9 pr-3.5' : 'px-3.5'} py-2 text-sm rounded-xl border ${
            error
              ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
              : `border-slate-300 dark:border-slate-700 ${focusRing}`
          } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
        />
      </div>
      {error ? (
        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
};
