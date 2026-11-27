import React from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '../common/ui/Button';

export interface QuickLoginAccount {
  id: 'admin' | 'user';
  initials: string;
  compactTitle: string;
  detailedTitle: string;
  roleLabel: string;
  roleBadge: string;
  accessLabel: string;
  email: string;
  password: string;
  permissionsDescription: string;
  buttonLabel: string;
}

interface QuickLoginAccountCardProps {
  account: QuickLoginAccount;
  variant: 'compact' | 'detailed';
  loading: boolean;
  onSelect: (email: string, password: string) => void;
}

const CARD_ACCENT_STYLES = {
  admin: {
    compactBtn:
      'border-amber-200 dark:border-amber-900/60 hover:border-amber-400 dark:hover:border-amber-700 hover:bg-amber-50/40 dark:hover:bg-amber-950/30',
    compactTitle: 'text-amber-900 dark:text-amber-300 group-hover:text-amber-700 dark:group-hover:text-amber-200',
    compactBadge: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300',
    detailedBox:
      'border-amber-200/80 dark:border-amber-800/80 bg-gradient-to-br from-amber-50/40 dark:from-amber-950/30 to-white dark:to-slate-900 hover:border-amber-400 dark:hover:border-amber-600',
    detailedAvatar: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400',
    detailedRole: 'text-amber-700 dark:text-amber-400',
    detailedAccess:
      'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    buttonVariant: 'amber' as const,
  },
  user: {
    compactBtn:
      'border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30',
    compactTitle: 'text-indigo-950 dark:text-indigo-300 group-hover:text-indigo-700 dark:group-hover:text-indigo-200',
    compactBadge: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300',
    detailedBox:
      'border-indigo-200/80 dark:border-indigo-800/80 bg-gradient-to-br from-indigo-50/40 dark:from-indigo-950/30 to-white dark:to-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600',
    detailedAvatar: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-400',
    detailedRole: 'text-indigo-700 dark:text-indigo-400',
    detailedAccess:
      'bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    buttonVariant: 'primary' as const,
  },
};

export const QuickLoginAccountCard: React.FC<QuickLoginAccountCardProps> = ({
  account,
  variant,
  loading,
  onSelect,
}) => {
  const styles = CARD_ACCENT_STYLES[account.id];

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => onSelect(account.email, account.password)}
        disabled={loading}
        className={`p-3 text-left rounded-xl bg-white dark:bg-slate-900 border transition-all text-xs shadow-2xs group cursor-pointer ${styles.compactBtn}`}
      >
        <span className={`font-bold block ${styles.compactTitle}`}>{account.compactTitle}</span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">
          {account.email}
        </span>
        <span
          className={`text-[9px] font-mono px-1.5 py-0.2 rounded mt-1.5 inline-block ${styles.compactBadge}`}
        >
          {account.roleBadge}
        </span>
      </button>
    );
  }

  return (
    <div
      className={`p-5 rounded-2xl border-2 transition-all shadow-xs flex flex-col justify-between ${styles.detailedBox}`}
    >
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${styles.detailedAvatar}`}
            >
              {account.initials}
            </div>
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                {account.detailedTitle}
              </h4>
              <span className={`text-[11px] font-medium ${styles.detailedRole}`}>
                {account.roleLabel}
              </span>
            </div>
          </div>
          <span className={`text-xs font-mono px-2 py-0.5 rounded border ${styles.detailedAccess}`}>
            {account.accessLabel}
          </span>
        </div>

        <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
          <p>
            <strong>Email:</strong> {account.email}
          </p>
          <p>
            <strong>Permisos:</strong> {account.permissionsDescription}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant={styles.buttonVariant}
        size="sm"
        onClick={() => onSelect(account.email, account.password)}
        disabled={loading}
        leftIcon={<KeyRound className="w-3.5 h-3.5" />}
        className="mt-4 w-full font-semibold"
      >
        {account.buttonLabel}
      </Button>
    </div>
  );
};
