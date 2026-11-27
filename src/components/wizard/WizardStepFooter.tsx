import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../common/ui/Button';

interface WizardStepFooterProps {
  onPrev?: () => void;
  prevLabel?: string;
  onNext?: () => void;
  nextLabel?: string;
}

export const WizardStepFooter: React.FC<WizardStepFooterProps> = ({
  onPrev,
  prevLabel = 'Paso Anterior',
  onNext,
  nextLabel,
}) => {
  return (
    <div
      className={`flex items-center ${
        onPrev && onNext ? 'justify-between' : onNext ? 'justify-end' : 'justify-start'
      } mt-8 pt-6 border-t border-slate-100 dark:border-slate-800`}
    >
      {onPrev && (
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={onPrev}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          className="text-slate-700 dark:text-slate-300"
        >
          {prevLabel}
        </Button>
      )}

      {onNext && nextLabel && (
        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={onNext}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="px-5 py-2.5 font-medium shadow-sm hover:shadow"
        >
          {nextLabel}
        </Button>
      )}
    </div>
  );
};
