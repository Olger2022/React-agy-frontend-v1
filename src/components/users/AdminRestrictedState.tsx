import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, LogIn, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { Card } from '../common/ui/Card';
import { buttonVariants } from '../common/ui/buttonStyles';

export const AdminRestrictedState: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <Card className="p-8 sm:p-10 text-center space-y-5">
        <div
          aria-hidden="true"
          className="w-16 h-16 bg-amber-100/90 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 rounded-2xl ring-1 ring-amber-200/80 dark:ring-amber-800/60 flex items-center justify-center mx-auto"
        >
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
            Acceso Restringido
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
            Esta sección está disponible exclusivamente para cuentas con rol de{' '}
            <strong className="text-slate-700 dark:text-slate-200">Administrador</strong>.{' '}
            {isAuthenticated
              ? 'Tu cuenta actual no cuenta con permisos de administración de usuarios.'
              : 'Inicia sesión con una cuenta autorizada para gestionar usuarios y permisos.'}
          </p>
        </div>
        <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
          {!isAuthenticated && (
            <NavLink
              to="/login"
              state={{ from: `${location.pathname}${location.search}` }}
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Iniciar Sesión</span>
            </NavLink>
          )}
          <NavLink
            to="/"
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Volver al Panel Principal</span>
          </NavLink>
        </div>
      </Card>
    </div>
  );
};
