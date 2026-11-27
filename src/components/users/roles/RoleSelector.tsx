import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { RoleCheckboxItem } from './RoleCheckboxItem';
import { RolePresetCard } from './RolePresetCard';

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
      <div
        className={`grid grid-cols-1 ${
          compact ? 'sm:grid-cols-2 max-w-lg gap-3' : 'sm:grid-cols-2 gap-2.5'
        }`}
      >
        <RolePresetCard
          title="Usuario Común"
          description="Rol estándar: lectura de clientes."
          badgeText="ROLE_USER"
          icon={UserCheck}
          selected={isStandard}
          compact={compact}
          accent="indigo"
          onSelect={() => onChange(['ROLE_USER'])}
        />

        <RolePresetCard
          title="Administrador"
          description="Acceso total: clientes y usuarios."
          badgeText="ROLE_ADMIN + USER"
          icon={ShieldCheck}
          selected={isAdminPreset}
          compact={compact}
          accent="amber"
          onSelect={() => onChange(['ROLE_ADMIN', 'ROLE_USER'])}
        />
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
          <RoleCheckboxItem
            role="ROLE_USER"
            checked={roles.includes('ROLE_USER')}
            accent="indigo"
            onToggle={() => handleToggleRole('ROLE_USER')}
          />
          <RoleCheckboxItem
            role="ROLE_ADMIN"
            checked={roles.includes('ROLE_ADMIN')}
            accent="amber"
            onToggle={() => handleToggleRole('ROLE_ADMIN')}
          />
        </div>
      </div>

      {error && <p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
};
