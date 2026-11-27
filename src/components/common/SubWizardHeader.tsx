import React from 'react';
import { Sparkles } from 'lucide-react';

interface SubWizardHeaderProps {
  title: string;
  steps: { number: number; label: string }[];
  currentStep: number;
  accent?: 'indigo' | 'amber';
}

export const SubWizardHeader: React.FC<SubWizardHeaderProps> = ({
  title,
  steps,
  currentStep,
  accent = 'indigo',
}) => {
  const iconColor =
    accent === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-indigo-600 dark:text-indigo-400';
  const borderColor =
    accent === 'amber'
      ? 'border-amber-200/60 dark:border-amber-800/60'
      : 'border-indigo-200/60 dark:border-indigo-800/60';
  const activeBg = accent === 'amber' ? 'bg-amber-600 text-white' : 'bg-indigo-600 text-white';

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b ${borderColor}`}>
      <div className="flex items-center gap-2">
        <Sparkles className={`w-5 h-5 ${iconColor}`} />
        <h3 className="font-bold text-slate-900 dark:text-white text-base">{title}</h3>
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold">
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            {index > 0 && <span>&rarr;</span>}
            <span
              className={`px-2 py-0.5 rounded ${
                currentStep === step.number
                  ? activeBg
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {step.number}. {step.label}
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
