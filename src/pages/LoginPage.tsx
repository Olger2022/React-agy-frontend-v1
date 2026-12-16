import React, { useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { LoginForm, type LoginFormHandle } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { TestAccountsCard } from '../components/auth/TestAccountsCard';
import { AlertBanner } from '../components/common/AlertBanner';
import { BackendStatusBadge } from '../components/common/BackendStatusBadge';
import { ThemeToggle } from '../components/common/ThemeToggle';
import type { LoginFormValues } from '../schemas/auth.schema';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { RegisterRequest } from '../types';

function getSafeRedirectPath(state: unknown): string {
  if (
    state &&
    typeof state === 'object' &&
    'from' in state &&
    typeof (state as { from?: unknown }).from === 'string'
  ) {
    const raw = (state as { from: string }).from;
    if (raw.startsWith('/') && !raw.startsWith('//') && raw !== '/login') {
      return raw;
    }
  }
  return '/';
}

export const LoginPage: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const checkingSession = useAuthStore((state) => state.checkingSession);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const loading = useAuthStore((state) => state.loading);
  const showToast = useToastStore((state) => state.showToast);
  const navigate = useNavigate();
  const location = useLocation();
  const loginFormRef = useRef<LoginFormHandle>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const redirectTo = getSafeRedirectPath(location.state);

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  if (checkingSession) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-indigo-50/50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950"
      >
        <div className="w-full max-w-md rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-8 shadow-xl space-y-4 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 mx-auto" />
          <div className="h-5 w-44 rounded-lg bg-slate-200 dark:bg-slate-800 mx-auto" />
          <div className="h-3 w-64 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 mx-auto" />
        </div>
        <span className="sr-only">Verificando sesión…</span>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (values: LoginFormValues) => {
    clearError();
    await login(values);
    showToast(
      `¡Sesión iniciada correctamente con ${values.email}!`,
      'success',
      'Bienvenido',
      5000
    );
    navigate(redirectTo, { replace: true });
  };

  const handleRegisterSubmit = async (values: RegisterRequest) => {
    clearError();
    const createdUser = await register(values);
    showToast(
      `¡Cuenta creada correctamente! Bienvenido, ${createdUser.name}.`,
      'success',
      'Registro Exitoso',
      5000
    );
    navigate(redirectTo, { replace: true });
  };

  const handleSelectTestAccount = (credentials: LoginFormValues) => {
    clearError();
    loginFormRef.current?.fillCredentials(credentials);
  };

  const handleSwitchToRegister = () => {
    clearError();
    setMode('register');
  };

  const handleSwitchToLogin = () => {
    clearError();
    setMode('login');
  };

  const isRegisterMode = mode === 'register';

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-gradient-to-br from-slate-100 via-indigo-50/50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-4xl flex items-center justify-between mb-4">
        <NavLink
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors rounded-xl px-2.5 py-1.5 hover:bg-white/60 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al inicio</span>
        </NavLink>
        <div className="flex items-center gap-2.5">
          <BackendStatusBadge variant="pill" />
          <ThemeToggle />
        </div>
      </div>

      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-slate-900/10 dark:shadow-black/50 border border-slate-200/80 dark:border-slate-800 ring-1 ring-black/5 dark:ring-white/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="relative overflow-hidden lg:col-span-5 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 sm:p-10 text-white flex flex-col items-center justify-center text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-purple-400/20 blur-2xl"
          />

          <div className="relative flex flex-col items-center space-y-4">
            <div
              aria-hidden="true"
              className="w-20 h-20 rounded-2xl bg-white/15 backdrop-blur-xs ring-1 ring-white/25 flex items-center justify-center shadow-lg shadow-indigo-950/20"
            >
              <ShieldCheck className="w-10 h-10 text-white" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <p translate="no" className="text-3xl font-extrabold tracking-tight">
                AGY Security
              </p>
              <p className="text-sm text-indigo-100/90 max-w-xs leading-relaxed">
                Gestiona tu equipo de forma segura
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 text-[11px] font-semibold mb-1">
                {isRegisterMode ? (
                  <UserPlus className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Lock className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{isRegisterMode ? 'Nueva Cuenta' : 'Acceso al Sistema'}</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
                {isRegisterMode ? 'Crear Cuenta' : 'Iniciar Sesión'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isRegisterMode
                  ? 'Completa tus datos para registrarte y acceder a la plataforma.'
                  : 'Ingresa tu correo electrónico y contraseña para continuar.'}
              </p>
            </div>

            {error ? <AlertBanner variant="error">{error}</AlertBanner> : null}

            {isRegisterMode ? (
              <RegisterForm
                onSubmit={handleRegisterSubmit}
                onSwitchToLogin={handleSwitchToLogin}
                loading={loading}
              />
            ) : (
              <>
                <LoginForm ref={loginFormRef} onSubmit={handleSubmit} loading={loading} />

                <TestAccountsCard
                  onSelectAccount={handleSelectTestAccount}
                  onRegisterClick={handleSwitchToRegister}
                  disabled={loading}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
