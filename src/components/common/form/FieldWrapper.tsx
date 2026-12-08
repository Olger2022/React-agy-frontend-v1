import React from 'react';

interface FieldWrapperProps {
  id: string;
  feedbackId: string;
  label?: string;
  error?: string;
  helperText?: string;
  errorClassName?: string;
  helperClassName?: string;
  labelClassName?: string;
  className?: string;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  id,
  feedbackId,
  label,
  error,
  helperText,
  errorClassName = 'text-[11px] text-rose-600 dark:text-rose-400 mt-1',
  helperClassName = 'text-[11px] text-slate-500 dark:text-slate-400 mt-1',
  labelClassName = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1',
  className = '',
  children,
}) => {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={labelClassName}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={feedbackId} role="alert" className={errorClassName}>
          {error}
        </p>
      ) : helperText ? (
        <p id={feedbackId} className={helperClassName}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
