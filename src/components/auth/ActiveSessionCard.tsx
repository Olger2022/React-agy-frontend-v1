import React from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import type { UserDto } from '../../types';
import { Badge } from '../common/ui/Badge';
import { SessionInfoItem } from './SessionInfoItem';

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
        <SessionInfoItem label="Nombre">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {user.name}
          </span>
        </SessionInfoItem>
        <SessionInfoItem label="Email">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {user.email}
          </span>
        </SessionInfoItem>
        <SessionInfoItem label="Roles Asignados">
          <div className="flex items-center gap-1.5 mt-1">
            {user.roles?.map((role) => (
              <Badge
                key={role}
                variant={role === 'ROLE_ADMIN' ? 'amber' : 'indigo'}
                className="text-xs"
              >
                {role}
              </Badge>
            ))}
          </div>
        </SessionInfoItem>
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
