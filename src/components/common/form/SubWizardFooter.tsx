import React from 'react';
import { Send } from 'lucide-react';
import { Button } from '../ui/Button';

interface SubWizardFooterProps {
  onBack?: () => void;
  backLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
  onSubmit?: () => void;
  submitLabel?: string;
  submitting?: boolean;
  submittingLabel?: string;
  accent?: 'indigo' | 'amber';
}

export const SubWizardFooter: React.FC<SubWizardFooterProps> = ({
  onBack,
  backLabel = '← Volver',
  onNext,
  nextLabel,
  onSubmit,
  submitLabel,
  submitting = false,
  submittingLabel = 'Enviando...',
  accent = 'indigo',
}) => {
  return (
    <div className={`flex ${onBack ? 'justify-between' : 'justify-end'} items-center pt-3`}>
      {onBack && (
        <Button type="button" variant="ghost" size="xs" onClick={onBack}>
          {backLabel}
        </Button>
      )}

      {onNext && nextLabel && (
        <Button
          type="button"
          variant={accent === 'amber' ? 'amber' : 'primary'}
          size="sm"
          onClick={onNext}
          className="font-semibold"
        >
          {nextLabel}
        </Button>
      )}

      {onSubmit && submitLabel && (
        <Button
          type="button"
          variant="emerald"
          size="sm"
          onClick={onSubmit}
          disabled={submitting}
          leftIcon={<Send className="w-3.5 h-3.5" />}
          className="px-5"
        >
          {submitting ? submittingLabel : submitLabel}
        </Button>
      )}
    </div>
  );
};
