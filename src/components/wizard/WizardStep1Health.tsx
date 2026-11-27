import React, { useEffect, useState } from 'react';
import { Database, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import { authApi } from '../../api/auth.api';
import type { BackendHealth } from '../../types';
import { WizardStepHeader } from './WizardStepHeader';
import { WizardStepFooter } from './WizardStepFooter';
import { HealthStatusBanner } from './HealthStatusBanner';
import { ArchitectureCard } from './ArchitectureCard';

interface Step1Props {
  onNext: () => void;
}

export const WizardStep1Health: React.FC<Step1Props> = ({ onNext }) => {
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [responseTime, setResponseTime] = useState<number | null>(null);

  const runHealthCheck = async () => {
    const start = performance.now();
    try {
      const data = await authApi.checkHealth();
      return {
        health: data,
        elapsed: Math.round(performance.now() - start),
      };
    } catch {
      return {
        health: { status: 'DOWN' } as BackendHealth,
        elapsed: null,
      };
    }
  };

  useEffect(() => {
    let active = true;
    void runHealthCheck().then((result) => {
      if (!active) return;
      setHealth(result.health);
      setResponseTime(result.elapsed);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRecheck = async () => {
    setLoading(true);
    const result = await runHealthCheck();
    setHealth(result.health);
    setResponseTime(result.elapsed);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <WizardStepHeader
          badgeText="Paso 1 de 5"
          title="Diagnóstico del Backend Spring Boot"
          subtitle="Verificación de conectividad con la API REST (3-spring-api), Actuator y base de datos H2."
          actions={
            <button
              type="button"
              onClick={handleRecheck}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`}
              />
              <span>Re-verificar Conexión</span>
            </button>
          }
        />

        <div className="mt-6">
          <HealthStatusBanner loading={loading} health={health} responseTime={responseTime} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <ArchitectureCard
            icon={<Server className="w-4 h-4" />}
            iconWrapperClassName="bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400"
            title="Servidor Spring Boot 4"
            description="Java 25 con Spring WebMvc, Actuator y dev proxy configurado en Vite."
            footerText="localhost:8080"
            dotColorClassName="bg-emerald-500"
          />
          <ArchitectureCard
            icon={<ShieldCheck className="w-4 h-4" />}
            iconWrapperClassName="bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-400"
            title="Seguridad & Cookies"
            description="Spring Security 7.1 + JWT emitido en HttpOnly Cookie con flag SameSite=Lax."
            footerText="Cookie: token (HttpOnly)"
            dotColorClassName="bg-indigo-500"
          />
          <ArchitectureCard
            icon={<Database className="w-4 h-4" />}
            iconWrapperClassName="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400"
            title="Base de Datos H2"
            description="En memoria (testdb) con 10 clientes de muestra precargados desde import.sql."
            footerText="/h2-console"
            dotColorClassName="bg-emerald-500"
          />
        </div>

        <WizardStepFooter
          onNext={onNext}
          nextLabel="Continuar al Paso 2: Autenticación"
        />
      </div>
    </div>
  );
};
