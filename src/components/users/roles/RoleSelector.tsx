import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

interface RoleSelectorProps {
  roles: string[];
  onChange: (nextRoles: string[]) => void;
  error?: string;
  compact?: boolean;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  roles,
  onChange,
  error,
  compact = false,
}) => {
  const isStandard = roles.length === 1 && roles[0] === 'ROLE_USER';
  const isAdminPreset = roles.includes('ROLE_ADMIN') && roles.includes('ROLE_USER');

  const handleToggleRole = (role: string) => {
    if (roles.includes(role)) {
      if (roles.length === 1) return;
      onChange(roles.filter((r) => r !== role));
    } else {
      onChange([...roles, role]);
    }
  };

  return (
    <div className="space-y-3">
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2 max-w-lg gap-3' : 'sm:grid-cols-2 gap-2.5'}`}>
        <button
          type="button"
          aria-pressed={isStandard}
          onClick={() => onChange(['ROLE_USER'])}
          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
            isStandard
              ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold text-xs">
            <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Usuario Común</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Rol estándar: lectura de clientes.
          </p>
          {!compact && (
            <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
              ROLE_USER
            </span>
          )}
        </button>

        <button
          type="button"
          aria-pressed={isAdminPreset}
          onClick={() => onChange(['ROLE_ADMIN', 'ROLE_USER'])}
          className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
            isAdminPreset
              ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Administrador</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Acceso total: clientes y usuarios.
          </p>
          {!compact && (
            <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
              ROLE_ADMIN + USER
            </span>
          )}
        </button>
      </div>

      <div
        className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2 ${
          compact ? 'max-w-lg' : ''
        }`}
      >
        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          Configuración manual de roles:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={roles.includes('ROLE_USER')}
              onChange={() => handleToggleRole('ROLE_USER')}
              className="rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span>ROLE_USER</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={roles.includes('ROLE_ADMIN')}
              onChange={() => handleToggleRole('ROLE_ADMIN')}
              className="rounded text-amber-600 focus:ring-amber-500"
            />
            <span>ROLE_ADMIN</span>
          </label>
        </div>
      </div>

      {error && <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
};
