import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { LoginFormValues } from '../schemas/auth.schema';
import { AlertBanner } from '../components/common/AlertBanner';
import { QuickLoginCards } from '../components/auth/QuickLoginCards';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage: React.FC = () => {
  const login = useAuthStore((state) => state.login);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const loading = useAuthStore((state) => state.loading);
  const showToast = useToastStore((state) => state.showToast);
  const navigate = useNavigate();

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

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(`¡Autenticado como ${quickEmail}!`, 'success', 'Bienvenido', 5000);
      navigate('/');
    } catch {
      // error handled by store
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-100 dark:shadow-none mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Iniciar Sesión
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Autenticación con Spring Security mediante Cookies HttpOnly.
          </p>
        </div>

        {error && <AlertBanner variant="error">{error}</AlertBanner>}

        <QuickLoginCards onQuickLogin={handleQuickLogin} loading={loading} variant="compact" />

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <LoginForm onSubmit={handleSubmit} loading={loading} layout="vertical" />
        </div>
      </div>
    </div>
  );
};
