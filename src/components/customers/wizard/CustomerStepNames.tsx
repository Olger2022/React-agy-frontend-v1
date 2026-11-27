import React from 'react';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { FormField } from '../../common/FormField';

interface CustomerStepNamesProps {
  name: string;
  lastname: string;
  errors: Record<string, string>;
  onChange: (field: 'name' | 'lastname', value: string) => void;
  onNext: () => void;
}

export const CustomerStepNames: React.FC<CustomerStepNamesProps> = ({
  name,
  lastname,
  errors,
  onChange,
  onNext,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Ingresa el nombre y apellido del cliente (validación Zod + Jakarta: 2 a 50 caracteres).
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Nombre *"
          name="sub-customer-name"
          placeholder="Ej. Roberto"
          value={name}
          onChange={(val) => onChange('name', val)}
          error={errors.name}
        />
        <FormField
          label="Apellido *"
          name="sub-customer-lastname"
          placeholder="Ej. Morales"
          value={lastname}
          onChange={(val) => onChange('lastname', val)}
          error={errors.lastname}
        />
      </div>
      <SubWizardFooter onNext={onNext} nextLabel="Siguiente: Datos de Contacto →" />
    </div>
  );
};
