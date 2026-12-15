import React, { useId } from 'react';
import { ChevronDown, ShieldCheck, UserCheck } from 'lucide-react';
import { FieldWrapper } from '../../common/form/FieldWrapper';

interface RoleSelectorProps {
  label?: string;
  roles: string[];
  onChange: (nextRoles: string[]) => void;
  error?: string;
}

type RoleOptionKey = 'USER' | 'ADMIN';

const ROLE_OPTIONS: Record<RoleOptionKey, { label: string; description: string; roles: string[] }> = {
  USER: {
    label: 'Usuario Estándar',
    description: 'Permite consultar la lista de clientes y sus facturas en modo solo lectura.',
    roles: ['ROLE_USER'],
  },
  ADMIN: {
    label: 'Administrador',
    description: 'Acceso completo para gestionar clientes, facturación, usuarios y permisos.',
    roles: ['ROLE_ADMIN', 'ROLE_USER'],
  },
};

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  label = 'Rol de Usuario *',
  roles,
  onChange,
  error,
}) => {
  const selectId = useId();
  const feedbackId = `${selectId}-feedback`;
  const selectedKey: RoleOptionKey = roles.includes('ROLE_ADMIN') ? 'ADMIN' : 'USER';
  const currentOption = ROLE_OPTIONS[selectedKey];

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value as RoleOptionKey;
    onChange(ROLE_OPTIONS[key].roles);
  };

  return (
    <FieldWrapper
      id={selectId}
      feedbackId={feedbackId}
      label={label}
      labelClassName="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
      error={error}
      helperText={currentOption.description}
      errorClassName="text-[11px] text-rose-600 dark:text-rose-400 mt-1.5"
      helperClassName="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5"
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center"
        >
          {selectedKey === 'ADMIN' ? (
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          ) : (
            <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          )}
        </div>

        <select
          id={selectId}
          name="roles"
          value={selectedKey}
          onChange={handleSelectChange}
          aria-invalid={!!error || undefined}
          aria-describedby={feedbackId}
          className={`w-full appearance-none pl-9 pr-9 py-2.5 text-sm font-medium rounded-xl border bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 transition-[border-color,box-shadow,background-color] duration-150 focus:outline-none focus:ring-4 cursor-pointer shadow-2xs ${
            error
              ? 'border-rose-400 dark:border-rose-600 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-200 dark:border-slate-700/90 hover:border-slate-300 dark:hover:border-slate-600 focus:border-amber-500 focus:ring-amber-500/20'
          }`}
        >
          <option value="USER">Usuario Estándar — Solo lectura de clientes y facturas</option>
          <option value="ADMIN">Administrador — Acceso total al sistema</option>
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500"
        />
      </div>
    </FieldWrapper>
  );
};
