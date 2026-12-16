import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { authApi } from '../../services/apis';
import type { BackendHealth } from '../../types';

interface BackendStatusBadgeProps {
  variant?: 'pill' | 'row';
  className?: string;
}

type HealthState = BackendHealth['status'] | 'CHECKING';

const RETRY_DELAYS_MS = [5000, 10000, 15000];

export const BackendStatusBadge: React.FC<BackendStatusBadgeProps> = ({
  variant = 'pill',
  className = '',
}) => {
  const [status, setStatus] = useState<HealthState>('CHECKING');
  const [detail, setDetail] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const statusRef = useRef<HealthState>('CHECKING');

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const runHealthCheck = useCallback(
    (allowAutoRetry = false) => {
      const execute = (retryIndex: number) => {
        clearRetryTimer();
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;

        const scheduleNextRetry = () => {
          if (!allowAutoRetry || retryIndex >= RETRY_DELAYS_MS.length) return;
          retryTimerRef.current = window.setTimeout(() => {
            execute(retryIndex + 1);
          }, RETRY_DELAYS_MS[retryIndex]);
        };

        authApi
          .checkHealth({ signal: controller.signal })
          .then((health) => {
            if (controller.signal.aborted) return;
            const nextStatus: HealthState = health.status === 'UP' ? 'UP' : 'DOWN';
            statusRef.current = nextStatus;
            setStatus(nextStatus);
            setDetail(nextStatus === 'DOWN' ? (health.detail ?? null) : null);
            setLastChecked(new Date());

            if (nextStatus === 'DOWN') {
              scheduleNextRetry();
            }
          })
          .catch(() => {
            if (controller.signal.aborted) return;
            statusRef.current = 'DOWN';
            setStatus('DOWN');
            setDetail('No se pudo verificar el estado del servidor.');
            setLastChecked(new Date());
            scheduleNextRetry();
          });
      };

      execute(0);
    },
    [clearRetryTimer]
  );

  useEffect(() => {
    runHealthCheck(true);

    const handleOnline = () => {
      statusRef.current = 'CHECKING';
      setStatus('CHECKING');
      runHealthCheck(true);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && statusRef.current === 'DOWN') {
        statusRef.current = 'CHECKING';
        setStatus('CHECKING');
        runHealthCheck(false);
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearRetryTimer();
      controllerRef.current?.abort();
    };
  }, [runHealthCheck, clearRetryTimer]);

  const handleRecheck = () => {
    statusRef.current = 'CHECKING';
    setStatus('CHECKING');
    setDetail(null);
    runHealthCheck(false);
  };

  const isChecking = status === 'CHECKING';
  const isUp = status === 'UP';

  const statusLabel = isChecking
    ? 'Verificando servidor…'
    : isUp
      ? 'API en línea'
      : 'API sin conexión';

  const formattedTime = lastChecked
    ? lastChecked.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : null;

  const statusTooltip = detail
    ? formattedTime
      ? `${detail} (Última verificación: ${formattedTime})`
      : detail
    : formattedTime
      ? `Última verificación: ${formattedTime}`
      : undefined;

  const badgeTone = isChecking
    ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
    : isUp
      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70'
      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/70';

  const dotColor = isChecking
    ? 'bg-slate-400 animate-pulse'
    : isUp
      ? 'bg-emerald-500'
      : 'bg-rose-500';

  if (variant === 'row') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`flex items-center justify-between gap-3 ${className}`}
      >
        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <span>Backend API</span>
        </span>
        <div className="flex items-center gap-2">
          <span
            title={statusTooltip}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeTone}`}
          >
            <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
            <span>{statusLabel}</span>
          </span>
          <button
            type="button"
            onClick={handleRecheck}
            disabled={isChecking}
            aria-label="Verificar conexión con el servidor"
            title={detail ? `${detail}. Clic para reintentar` : 'Volver a verificar estado del backend'}
            className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 cursor-pointer"
          >
            <RefreshCw
              aria-hidden="true"
              className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      title={statusTooltip}
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border ${badgeTone} ${className}`}
    >
      {isChecking ? (
        <RefreshCw className="w-3 h-3 animate-spin shrink-0" aria-hidden="true" />
      ) : isUp ? (
        <Wifi className="w-3 h-3 shrink-0" aria-hidden="true" />
      ) : (
        <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      <span>{statusLabel}</span>
      <button
        type="button"
        onClick={handleRecheck}
        disabled={isChecking}
        aria-label="Reintentar verificación del backend"
        title={
          detail
            ? `${detail}. Clic para reintentar`
            : formattedTime
              ? `Verificado a las ${formattedTime}. Clic para actualizar`
              : 'Verificar ahora'
        }
        className="ml-0.5 p-0.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 cursor-pointer"
      >
        <RefreshCw
          className={`w-2.5 h-2.5 ${isChecking ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
