import React, { useId } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import { Button } from './ui/Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDangerous?: boolean;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  isDangerous = true,
  isLoading = false,
  onConfirm,
  onCancel,
}) => {
  const titleId = useId();
  const messageId = useId();
  const dialogRef = useDialogAccessibility({
    isOpen,
    onClose: onCancel,
    disabled: isLoading,
  });

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onClick={() => {
        if (!isLoading) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn overscroll-contain"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full border border-slate-200/90 dark:border-slate-800 ring-1 ring-black/5 dark:ring-white/10 shadow-2xl shadow-slate-950/25 p-6 overflow-hidden animate-scaleUp focus:outline-none"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          aria-label="Cerrar diálogo"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-start gap-4 pr-6">
          <div
            aria-hidden="true"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ring-1 ring-inset ${
              isDangerous
                ? 'bg-rose-100/90 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 ring-rose-200/70 dark:ring-rose-800/60'
                : 'bg-amber-100/90 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 ring-amber-200/70 dark:ring-amber-800/60'
            }`}
          >
            {isDangerous ? <Trash2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
          </div>

          <div className="flex-1 min-w-0">
            <h2 id={titleId} className="text-base font-bold text-slate-900 dark:text-white text-balance">
              {title}
            </h2>
            <p id={messageId} className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isLoading}
            className="font-semibold"
          >
            {cancelLabel}
          </Button>

          <Button
            type="button"
            variant={isDangerous ? 'danger' : 'amber'}
            size="sm"
            onClick={onConfirm}
            loading={isLoading}
            loadingText="Procesando…"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
