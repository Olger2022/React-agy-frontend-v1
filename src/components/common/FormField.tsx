import React, { useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { FieldWrapper } from './form/FieldWrapper';
import { TextInput } from './ui/TextInput';

interface FormFieldProps {
  ref?: React.Ref<HTMLInputElement>;
  label?: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
  focusColor?: 'indigo' | 'amber';
  className?: string;
  errorClassName?: string;
  autoComplete?: string;
  spellCheck?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  required?: boolean;
  maxLength?: number;
}

export const FormField: React.FC<FormFieldProps> = ({
  ref,
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  helperText,
  icon,
  rightElement,
  focusColor = 'indigo',
  className = '',
  errorClassName,
  autoComplete,
  spellCheck,
  inputMode,
  required,
  maxLength,
}) => {
  const generatedId = useId();
  const inputId = `${name}-${generatedId}`;
  const feedbackId = `${inputId}-feedback`;
  const hasFeedback = Boolean(error || helperText);

  return (
    <FieldWrapper
      id={inputId}
      feedbackId={feedbackId}
      label={label}
      error={error}
      helperText={helperText}
      errorClassName={errorClassName}
      className={className}
    >
      <TextInput
        ref={ref}
        id={inputId}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        hasError={!!error}
        icon={icon}
        rightElement={rightElement}
        focusColor={focusColor}
        autoComplete={autoComplete}
        spellCheck={spellCheck}
        inputMode={inputMode}
        required={required}
        maxLength={maxLength}
        aria-describedby={hasFeedback ? feedbackId : undefined}
      />
    </FieldWrapper>
  );
};
