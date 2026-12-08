import React from 'react';
import { NavLink } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export const NavbarBrand: React.FC = () => {
  return (
    <NavLink
      to="/"
      className="flex items-center gap-3 group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
    >
      <div
        aria-hidden="true"
        className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform"
      >
        <Building2 className="w-5 h-5" aria-hidden="true" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span
            translate="no"
            className="font-extrabold text-slate-900 dark:text-white text-lg tracking-tight"
          >
            GestiónPro
          </span>
        </div>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
          Plataforma de Administración
        </p>
      </div>
    </NavLink>
  );
};
