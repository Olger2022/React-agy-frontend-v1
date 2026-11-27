import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import type { LoginFormValues } from '../../schemas/auth.schema';
import { AlertBanner } from '../common/AlertBanner';
import { ActiveSessionCard } from '../auth/ActiveSessionCard';
import { QuickLoginCards } from '../auth/QuickLoginCards';
import { LoginForm } from '../auth/LoginForm';
import { WizardStepHeader } from './WizardStepHeader';
import { WizardStepFooter } from './WizardStepFooter';

interface Step2Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep2Auth: React.FC<Step2Props> = ({ onNext, onPrev }) => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const checkSession = useAuthStore((state) => state.checkSession);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const showToast = useToastStore((state) => state.showToast);

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(
        `¡Sesión iniciada correctamente como ${quickEmail}!`,
        'success',
        'Autenticación Exitosa',
        5000
      );
    } catch {
      // Error handled by AuthStore
    }
  };

  const handleCustomLogin = async (values: LoginFormValues) => {
    clearError();
    await login(values);
    showToast(
      `¡Bienvenido! Sesión iniciada con ${values.email}.`,
      'success',
      'Autenticación Exitosa',
      5000
    );
  };

  const handleLogout = async () => {
    await logout();
    showToast('Sesión cerrada y cookie HttpOnly invalidada.', 'info', 'Sesión Finalizada', 5000);
  };

  const handleRefreshSession = () => {
    void checkSession();
    showToast('Sesión verificada contra /api/auth/me', 'info', 'Estado Actualizado', 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <WizardStepHeader
          badgeText="Paso 2 de 5"
          title="Autenticación y Control de Roles (RBAC)"
          subtitle="Prueba la autenticación mediante cookies HttpOnly y evalúa los permisos de cada rol."
          actions={
            isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-xl transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            ) : undefined
          }
        />

        {error && (
          <AlertBanner variant="error" title="Error de autenticación" className="mt-6">
            {error}
          </AlertBanner>
        )}

        {isAuthenticated && user ? (
          <ActiveSessionCard user={user} onRefreshSession={handleRefreshSession} />
        ) : (
          <div className="mt-6 space-y-6">
            <QuickLoginCards
              onQuickLogin={handleQuickLogin}
              loading={loading}
              variant="detailed"
            />

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">
                O ingresa con otras credenciales
              </h4>
              <LoginForm
                onSubmit={handleCustomLogin}
                loading={loading}
                layout="inline"
                resetOnSuccess
              />
            </div>
          </div>
        )}

        <WizardStepFooter onPrev={onPrev} onNext={onNext} nextLabel="Continuar al Paso 3: Clientes" />
      </div>
    </div>
  );
};
