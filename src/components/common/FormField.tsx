import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { TextInput } from './ui/TextInput';

interface FormFieldProps {
  label?: string;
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
  errorClassName?: string;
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
  icon,
  focusColor = 'indigo',
  className = '',
  errorClassName = 'text-[11px] text-rose-600 dark:text-rose-400 mt-1',
}) => {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
        >
          {label}
        </label>
      )}
      <TextInput
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        hasError={!!error}
        icon={icon}
        focusColor={focusColor}
      />
      {error ? (
        <p className={errorClassName}>{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
};
