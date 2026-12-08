import React from 'react';
import type { LucideIcon } from 'lucide-react';

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  ref?: React.Ref<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
  focusColor?: 'indigo' | 'amber';
}

export const TextInput: React.FC<TextInputProps> = ({
  ref,
  value,
  onChange,
  hasError = false,
  icon: Icon,
  rightElement,
  focusColor = 'indigo',
  className = '',
  type = 'text',
  ...rest
}) => {
  const focusRing =
    focusColor === 'amber'
      ? 'focus:border-amber-500 dark:focus:border-amber-400 focus:ring-amber-500/20'
      : 'focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-indigo-500/20';
  const paddingLeft = Icon ? 'pl-10' : 'pl-3.5';
  const paddingRight = rightElement ? 'pr-10' : 'pr-3.5';

  return (
    <div className="relative group">
      {Icon && (
        <Icon
          aria-hidden="true"
          className="w-4 h-4 text-slate-400 dark:text-slate-500 group-focus-within:text-slate-600 dark:group-focus-within:text-slate-300 transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        />
      )}
      <input
        ref={ref}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={hasError || undefined}
        className={`w-full ${paddingLeft} ${paddingRight} py-2.5 text-sm rounded-xl border transition-[border-color,box-shadow,background-color] duration-150 ${
          hasError
            ? 'border-rose-400 dark:border-rose-600 focus:border-rose-500 focus:ring-rose-500/20'
            : `border-slate-200 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 ${focusRing}`
        } focus:outline-none focus:ring-4 bg-white dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-2xs ${className}`}
        {...rest}
      />
      {rightElement && (
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
          {rightElement}
        </div>
      )}
    </div>
  );
};
