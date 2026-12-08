import React, { useEffect } from 'react';
import { Navigate, NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, CheckCircle2, Lock, ShieldCheck, Users } from 'lucide-react';
import { LoginForm } from '../components/auth/LoginForm';
import { AlertBanner } from '../components/common/AlertBanner';
import { ThemeToggle } from '../components/common/ThemeToggle';
import type { LoginFormValues } from '../schemas/auth.schema';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';

export const LoginPage: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const loading = useAuthStore((state) => state.loading);
  const showToast = useToastStore((state) => state.showToast);
  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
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
    navigate('/');
  };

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
        <ThemeToggle />
      </div>

      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-slate-900/10 dark:shadow-black/50 border border-slate-200/80 dark:border-slate-800 ring-1 ring-black/5 dark:ring-white/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="relative overflow-hidden lg:col-span-5 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-8 sm:p-10 text-white flex flex-col justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-purple-400/20 blur-2xl"
          />

          <div className="relative space-y-6">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-xs ring-1 ring-white/20 flex items-center justify-center shadow-inner"
              >
                <Building2 className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div>
                <p translate="no" className="text-xl font-extrabold tracking-tight">
                  GestiónPro
                </p>
                <p className="text-xs text-indigo-100">Plataforma Empresarial</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <p className="text-2xl font-bold leading-snug text-balance">
                Control centralizado y seguro de tu organización
              </p>
              <p className="text-xs text-indigo-100/90 leading-relaxed">
                Administra clientes, usuarios y niveles de acceso desde una interfaz moderna y confiable.
              </p>
            </div>
          </div>

          <ul className="relative space-y-3.5 pt-8 text-xs text-indigo-50">
            <li className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-white/15 ring-1 ring-white/15 flex items-center justify-center shrink-0"
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span>Gestión integral de cartera de clientes</span>
            </li>
            <li className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-white/15 ring-1 ring-white/15 flex items-center justify-center shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span>Control de permisos por roles de usuario</span>
            </li>
            <li className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-white/15 ring-1 ring-white/15 flex items-center justify-center shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span>Acceso protegido y cifrado de credenciales</span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 text-[11px] font-semibold mb-1">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Acceso al Sistema</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
                Iniciar Sesión
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ingresa tu correo electrónico y contraseña para continuar.
              </p>
            </div>

            {error && <AlertBanner variant="error">{error}</AlertBanner>}

            <LoginForm onSubmit={handleSubmit} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
};
