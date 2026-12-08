import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, type LucideIcon } from 'lucide-react';

interface ContactCellProps {
  icon: LucideIcon;
  value?: string | null;
  emptyFallback?: React.ReactNode;
  copyable?: boolean;
}

export const ContactCell: React.FC<ContactCellProps> = ({
  icon: Icon,
  value,
  emptyFallback,
  copyable = false,
}) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!value) {
    return <>{emptyFallback ?? null}</>;
  }

  const handleCopy = async () => {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard permission denials silently
    }
  };

  return (
    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 min-w-0 group/contact">
      <Icon aria-hidden="true" className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
      <span className="truncate max-w-[220px]" title={value}>
        {value}
      </span>
      {copyable && (
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? `Copiado ${value}` : `Copiar ${value}`}
          title={copied ? '¡Copiado!' : 'Copiar correo'}
          className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 opacity-0 group-hover/contact:opacity-100 focus-visible:opacity-100 transition-[opacity,color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shrink-0"
        >
          {copied ? (
            <Check className="w-3 h-3 text-emerald-500" aria-hidden="true" />
          ) : (
            <Copy className="w-3 h-3" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};
