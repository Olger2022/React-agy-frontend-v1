import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

type AlertVariant = 'error' | 'warning' | 'info' | 'success';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { wrapper: string; iconWrap: string; Icon: React.FC<{ className?: string }> }
> = {
  error: {
    wrapper:
      'bg-rose-50/90 dark:bg-rose-950/45 border-rose-200/90 dark:border-rose-800/80 text-rose-900 dark:text-rose-200',
    iconWrap: 'bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400',
    Icon: AlertCircle,
  },
  warning: {
    wrapper:
      'bg-amber-50/90 dark:bg-amber-950/40 border-amber-200/90 dark:border-amber-800/80 text-amber-900 dark:text-amber-200',
    iconWrap: 'bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400',
    Icon: AlertTriangle,
  },
  info: {
    wrapper:
      'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-800/70 text-indigo-950 dark:text-indigo-200',
    iconWrap: 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400',
    Icon: Info,
  },
  success: {
    wrapper:
      'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200/90 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-200',
    iconWrap: 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant = 'info',
  title,
  children,
  className = '',
}) => {
  const { wrapper, iconWrap, Icon } = VARIANT_STYLES[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`p-3.5 sm:p-4 rounded-2xl border text-xs flex items-start gap-3 shadow-2xs ${wrapper} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${iconWrap}`}
      >
        <Icon className="w-4 h-4" />
      </span>
      <div className="flex-1 min-w-0 leading-relaxed pt-0.5">
        {title && <p className="font-bold text-xs mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};
