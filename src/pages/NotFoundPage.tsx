import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-4 text-center">
      <div>
        <h1 className="text-6xl font-black text-slate-200 dark:text-slate-800">404</h1>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mt-2">Página no encontrada</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
          La ruta a la que intentas acceder no existe en la aplicación.
        </p>
        <div className="mt-6">
          <NavLink
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-500/25 transition-all active:scale-95"
          >
            <Home className="w-4 h-4" />
            <span>Volver al Panel Principal</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
};
