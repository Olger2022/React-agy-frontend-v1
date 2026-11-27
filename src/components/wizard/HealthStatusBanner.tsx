import React from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import type { BackendHealth } from '../../types';

interface HealthStatusBannerProps {
  loading: boolean;
  health: BackendHealth | null;
  responseTime: number | null;
}

export const HealthStatusBanner: React.FC<HealthStatusBannerProps> = ({
  loading,
  health,
  responseTime,
}) => {
  if (loading) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
        <RefreshCw className="w-5 h-5 animate-spin text-indigo-600 dark:text-indigo-400" />
        <p className="text-sm font-medium">
          Verificando comunicación con http://localhost:8080/actuator/health...
        </p>
      </div>
    );
  }

  if (health?.status === 'UP') {
    return (
      <div className="flex items-start gap-4 p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
        <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-semibold text-base">¡Backend Spring Boot Conectado y Operativo!</h3>
          <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
            La API respondió exitosamente al endpoint <code>/actuator/health</code> en{' '}
            <strong>{responseTime} ms</strong> a través del proxy de Vite.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4 p-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200">
      <XCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
      <div>
        <h3 className="font-semibold text-base">Backend no detectado en ejecución</h3>
        <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
          Para probar en tiempo real con Spring Boot, abre una terminal en la carpeta{' '}
          <code>3-spring-api</code> y ejecuta:
        </p>
        <div className="mt-2.5 p-3 rounded-lg bg-amber-900/10 dark:bg-amber-900/30 font-mono text-xs text-amber-950 dark:text-amber-200 flex items-center justify-between">
          <span>./mvnw spring-boot:run</span>
          <span className="text-[11px] text-amber-700 dark:text-amber-400 font-sans font-medium">
            Puerto 8080
          </span>
        </div>
        <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
          Nota: Puedes continuar navegando el asistente para explorar la arquitectura y la interfaz
          frontend.
        </p>
      </div>
    </div>
  );
};
