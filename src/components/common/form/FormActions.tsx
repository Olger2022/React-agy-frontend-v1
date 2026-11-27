import React from 'react';
import { Save } from 'lucide-react';
import { Button } from '../ui/Button';

interface FormActionsProps {
  onCancel: () => void;
  submitLabel: string;
  submittingLabel?: string;
  cancelLabel?: string;
  submitting?: boolean;
  accent?: 'indigo' | 'amber';
  submitIcon?: React.ReactNode;
}

export const FormActions: React.FC<FormActionsProps> = ({
  onCancel,
  submitLabel,
  submittingLabel = 'Guardando...',
  cancelLabel = 'Cancelar',
  submitting = false,
  accent = 'indigo',
  submitIcon = <Save className="w-3.5 h-3.5" />,
}) => {
  return (
    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
      <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        variant={accent === 'amber' ? 'amber' : 'primary'}
        size="sm"
        disabled={submitting}
        leftIcon={submitIcon}
        className="px-5"
      >
        {submitting ? submittingLabel : submitLabel}
      </Button>
    </div>
  );
};
