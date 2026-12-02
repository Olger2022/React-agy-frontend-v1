import React from 'react';
import { TextArea } from './ui/TextArea';

interface TextAreaFieldProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  rows?: number;
  maxLength?: number;
  focusColor?: 'indigo' | 'amber';
  className?: string;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  helperText,
  rows = 3,
  maxLength,
  focusColor = 'indigo',
  className = '',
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
      <TextArea
        id={name}
        name={name}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        hasError={!!error}
        focusColor={focusColor}
      />
      {error ? (
        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{helperText}</p>
      ) : null}
    </div>
  );
};
