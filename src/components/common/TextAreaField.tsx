import React, { useId } from 'react';
import { FieldWrapper } from './form/FieldWrapper';
import { TextArea } from './ui/TextArea';

interface TextAreaFieldProps {
  ref?: React.Ref<HTMLTextAreaElement>;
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
  ref,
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
  const generatedId = useId();
  const fieldId = `${name}-${generatedId}`;
  const feedbackId = `${fieldId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  return (
    <FieldWrapper
      id={fieldId}
      feedbackId={feedbackId}
      label={label}
      error={error}
      helperText={helperText}
      helperClassName="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums"
      className={className}
    >
      <TextArea
        ref={ref}
        id={fieldId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        hasError={!!error}
        focusColor={focusColor}
        aria-describedby={hasFeedback ? feedbackId : undefined}
      />
    </FieldWrapper>
  );
};
