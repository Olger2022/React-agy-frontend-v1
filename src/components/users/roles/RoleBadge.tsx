import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

interface RoleBadgeProps {
  roles?: string[];
  mode?: 'summary' | 'chips';
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({ roles = [], mode = 'summary' }) => {
  if (mode === 'chips') {
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {roles.map((role) => (
          <span
            key={role}
            className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
              role === 'ROLE_ADMIN'
                ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
            }`}
          >
            {role === 'ROLE_ADMIN' ? 'Administrador' : 'Usuario'}
          </span>
        ))}
      </div>
    );
  }

  const isUserAdmin = roles.includes('ROLE_ADMIN');

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {isUserAdmin ? (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
          <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
          <span>ADMINISTRADOR</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-medium bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
          <UserCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
          <span>Usuario Estándar</span>
        </span>
      )}
    </div>
  );
};
