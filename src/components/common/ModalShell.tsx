import React, { useId } from 'react';
import { X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconWrapperClassName?: string;
  maxWidthClassName?: string;
  closeOnBackdrop?: boolean;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  iconWrapperClassName = 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400',
  maxWidthClassName = 'max-w-lg',
  closeOnBackdrop = true,
  children,
}) => {
  const titleId = useId();
  const subtitleId = useId();
  const dialogRef = useDialogAccessibility({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={subtitleId}
      onClick={() => {
        if (closeOnBackdrop) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn overscroll-contain"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`bg-white dark:bg-slate-900 rounded-2xl ${maxWidthClassName} w-full border border-slate-200/90 dark:border-slate-800 ring-1 ring-black/5 dark:ring-white/10 shadow-2xl shadow-slate-950/25 overflow-hidden max-h-[90vh] flex flex-col focus:outline-none animate-scaleUp`}
      >
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-slate-800/50 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ring-1 ring-inset ring-black/5 dark:ring-white/10 ${iconWrapperClassName}`}
            >
              {icon}
            </div>
            <div className="min-w-0">
              <h2 id={titleId} className="font-bold text-slate-900 dark:text-white text-base truncate">
                {title}
              </h2>
              <p id={subtitleId} className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-700/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
