import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Card } from '../components/common/ui/Card';
import { buttonVariants } from '../components/common/ui/buttonStyles';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 sm:p-10 text-center space-y-5">
        <div
          aria-hidden="true"
          className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 flex items-center justify-center mx-auto"
        >
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <p
            aria-hidden="true"
            className="text-5xl font-black tracking-tight text-slate-200 dark:text-slate-800 tabular-nums"
          >
            404
          </p>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white text-balance">
            Página no encontrada
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            La ruta a la que intentas acceder no existe o fue movida dentro de la aplicación.
          </p>
        </div>
        <div className="pt-1">
          <NavLink
            to="/"
            className={buttonVariants({ variant: 'primary', size: 'md', className: 'px-6' })}
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Volver al Panel Principal</span>
          </NavLink>
        </div>
      </Card>
    </div>
  );
};
