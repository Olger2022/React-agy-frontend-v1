import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  QuickLoginAccountCard,
  type QuickLoginAccount,
} from './QuickLoginAccountCard';

const QUICK_LOGIN_ACCOUNTS: QuickLoginAccount[] = [
  {
    id: 'admin',
    initials: 'AD',
    compactTitle: 'Administrador',
    detailedTitle: 'Administrador Completo',
    roleLabel: 'ROLE_ADMIN + ROLE_USER',
    roleBadge: 'ROLE_ADMIN',
    accessLabel: 'Full Access',
    email: 'admin@example.com',
    password: 'admin123',
    permissionsDescription: 'CRUD de Clientes y Gestión total de Usuarios.',
    buttonLabel: 'Iniciar sesión como ADMIN',
  },
  {
    id: 'user',
    initials: 'US',
    compactTitle: 'Usuario Estándar',
    detailedTitle: 'Usuario Estándar',
    roleLabel: 'ROLE_USER',
    roleBadge: 'ROLE_USER',
    accessLabel: 'Read Only',
    email: 'user@example.com',
    password: 'user123',
    permissionsDescription: 'Solo lectura de Clientes. Sin acceso a Usuarios.',
    buttonLabel: 'Iniciar sesión como USER',
  },
];

interface QuickLoginCardsProps {
  onQuickLogin: (email: string, password: string) => void;
  loading: boolean;
  variant?: 'compact' | 'detailed';
}

export const QuickLoginCards: React.FC<QuickLoginCardsProps> = ({
  onQuickLogin,
  loading,
  variant = 'compact',
}) => {
  if (variant === 'compact') {
    return (
      <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/60 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Accesos de Prueba Rápidos (1 Clic)</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {QUICK_LOGIN_ACCOUNTS.map((account) => (
            <QuickLoginAccountCard
              key={account.id}
              account={account}
              variant="compact"
              loading={loading}
              onSelect={onQuickLogin}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Acceso Rápido con Cuentas de Prueba Preconfiguradas
        </h3>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Prueba con 1 clic los dos roles predeterminados en <code>import.sql</code>:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {QUICK_LOGIN_ACCOUNTS.map((account) => (
          <QuickLoginAccountCard
            key={account.id}
            account={account}
            variant="detailed"
            loading={loading}
            onSelect={onQuickLogin}
          />
        ))}
      </div>
    </div>
  );
};
