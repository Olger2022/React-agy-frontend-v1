import React from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import type { UserDto } from '../../types';

interface ActiveSessionCardProps {
  user: UserDto;
  onRefreshSession: () => void;
}

export const ActiveSessionCard: React.FC<ActiveSessionCardProps> = ({
  user,
  onRefreshSession,
}) => {
  return (
    <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-slate-50 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/70">
      <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-semibold text-sm mb-4">
        <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        <span>Sesión Activa Detectada (/api/auth/me)</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="text-xs text-slate-400 dark:text-slate-500 block">Nombre</span>
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {user.name}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="text-xs text-slate-400 dark:text-slate-500 block">Email</span>
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {user.email}
          </span>
        </div>
        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <span className="text-xs text-slate-400 dark:text-slate-500 block">Roles Asignados</span>
          <div className="flex items-center gap-1.5 mt-1">
            {user.roles?.map((role) => (
              <span
                key={role}
                className={`text-xs px-2 py-0.5 rounded font-semibold ${
                  role === 'ROLE_ADMIN'
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                }`}
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-indigo-100/60 dark:border-indigo-900/40 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          Cookie <code>token</code> validada por Spring Security en cada petición
        </span>
        <button
          type="button"
          onClick={onRefreshSession}
          className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium inline-flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Re-verificar /api/auth/me
        </button>
      </div>
    </div>
  );
};
