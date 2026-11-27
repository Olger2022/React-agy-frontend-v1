import React from 'react';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { FormField } from '../../common/FormField';

interface UserStepAccountProps {
  name: string;
  email: string;
  errors: Record<string, string>;
  onChange: (field: 'name' | 'email', value: string) => void;
  onNext: () => void;
}

export const UserStepAccount: React.FC<UserStepAccountProps> = ({
  name,
  email,
  errors,
  onChange,
  onNext,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Ingresa el nombre del usuario y su correo institucional (validación Zod + Jakarta).
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Nombre Completo *"
          name="sub-user-name"
          placeholder="Ej. Lucas Silva"
          value={name}
          onChange={(val) => onChange('name', val)}
          error={errors.name}
          focusColor="amber"
        />
        <FormField
          label="Email *"
          name="sub-user-email"
          type="email"
          placeholder="lucas.silva@example.com"
          value={email}
          onChange={(val) => onChange('email', val)}
          error={errors.email}
          focusColor="amber"
        />
      </div>
      <SubWizardFooter
        onNext={onNext}
        nextLabel="Siguiente: Credenciales →"
        accent="amber"
      />
    </div>
  );
};
