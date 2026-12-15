import React from 'react';
import { Info } from 'lucide-react';
import type { LoginFormValues } from '../../schemas/auth.schema';

interface TestAccount {
  id: 'admin' | 'user';
  label: string;
  buttonLabel: string;
  credentials: LoginFormValues;
}

const TEST_ACCOUNTS: readonly TestAccount[] = [
  {
    id: 'admin',
    label: 'Admin',
    buttonLabel: 'Usar Admin',
    credentials: {
      email: 'admin@example.com',
      password: 'admin123',
    },
  },
  {
    id: 'user',
    label: 'Usuario',
    buttonLabel: 'Usar Usuario',
    credentials: {
      email: 'user@example.com',
      password: 'user123',
    },
  },
];

interface TestAccountsCardProps {
  onSelectAccount: (credentials: LoginFormValues) => void;
  onRegisterClick: () => void;
  disabled?: boolean;
}

export const TestAccountsCard: React.FC<TestAccountsCardProps> = ({
  onSelectAccount,
  onRegisterClick,
  disabled = false,
}) => {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/75 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Cuentas de prueba</span>
          </div>

          <div className="flex items-center gap-2">
            {TEST_ACCOUNTS.map((account) => (
              <button
                key={account.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectAccount(account.credentials)}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/60 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {account.buttonLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 text-xs">
          {TEST_ACCOUNTS.map((account) => (
            <p key={account.id} className="text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-800 dark:text-slate-100">
                {account.label}:
              </span>{' '}
              <code className="font-mono text-slate-600 dark:text-slate-300">
                {account.credentials.email} / {account.credentials.password}
              </code>
            </p>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        ¿No tienes cuenta?{' '}
        <button
          type="button"
          onClick={onRegisterClick}
          disabled={disabled}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Regístrate ahora
        </button>
      </p>
    </div>
  );
};
