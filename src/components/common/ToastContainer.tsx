import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X, type LucideIcon } from 'lucide-react';
import { useToastStore, type ToastType } from '../../stores/useToastStore';

interface ToastStyleConfig {
  container: string;
  bar: string;
  iconWrap: string;
  Icon: LucideIcon;
  defaultTitle: string;
}

const TOAST_STYLES: Record<ToastType, ToastStyleConfig> = {
  success: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-emerald-200 dark:border-emerald-800/80 text-slate-800 dark:text-slate-100 shadow-emerald-950/10 dark:shadow-black/50',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    iconWrap: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
    Icon: CheckCircle2,
    defaultTitle: 'Operación Exitosa',
  },
  error: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-rose-200 dark:border-rose-800/80 text-slate-800 dark:text-slate-100 shadow-rose-950/10 dark:shadow-black/50',
    bar: 'bg-rose-500 dark:bg-rose-400',
    iconWrap: 'bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400',
    Icon: AlertCircle,
    defaultTitle: 'Error',
  },
  warning: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-amber-200 dark:border-amber-800/80 text-slate-800 dark:text-slate-100 shadow-amber-950/10 dark:shadow-black/50',
    bar: 'bg-amber-500 dark:bg-amber-400',
    iconWrap: 'bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400',
    Icon: AlertTriangle,
    defaultTitle: 'Advertencia',
  },
  info: {
    container:
      'bg-white/95 dark:bg-slate-900/95 border-indigo-200 dark:border-indigo-800/80 text-slate-800 dark:text-slate-100 shadow-indigo-950/10 dark:shadow-black/50',
    bar: 'bg-indigo-500 dark:bg-indigo-400',
    iconWrap: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400',
    Icon: Info,
    defaultTitle: 'Información',
  },
};

export const ToastContainer: React.FC = () => {
  const toast = useToastStore((state) => state.toast);
  const hideToast = useToastStore((state) => state.hideToast);

  if (!toast) return null;

  const { container, bar, iconWrap, Icon, defaultTitle } = TOAST_STYLES[toast.type];

  return (
    <aside
      role="status"
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] w-full max-w-md px-4 pointer-events-none"
    >
      <div
        key={toast.id}
        className={`pointer-events-auto rounded-2xl border p-4 shadow-2xl ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-xl relative overflow-hidden transition-colors animate-slide-down ${container}`}
      >
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconWrap}`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 pr-1">
            <p className="font-bold text-xs tracking-tight text-slate-900 dark:text-white">
              {toast.title || defaultTitle}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed break-words">
              {toast.message}
            </p>
          </div>
          <button
            type="button"
            onClick={hideToast}
            aria-label="Cerrar notificación"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shrink-0"
            title="Cerrar notificación"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full w-full origin-left animate-toast-progress ${bar}`}
            style={{ animationDuration: `${toast.duration}ms` }}
          />
        </div>
      </div>
    </aside>
  );
};
