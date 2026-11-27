import React from 'react';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { FormField } from '../../common/FormField';

interface CustomerStepContactProps {
  email: string;
  phone: string;
  errors: Record<string, string>;
  onChange: (field: 'email' | 'phone', value: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const CustomerStepContact: React.FC<CustomerStepContactProps> = ({
  email,
  phone,
  errors,
  onChange,
  onBack,
  onNext,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Ingresa el correo electrónico (único en la base de datos) y el teléfono opcional.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Email *"
          name="sub-customer-email"
          type="email"
          placeholder="roberto.morales@example.com"
          value={email}
          onChange={(val) => onChange('email', val)}
          error={errors.email}
        />
        <FormField
          label="Teléfono (opcional)"
          name="sub-customer-phone"
          placeholder="555-0199"
          value={phone}
          onChange={(val) => onChange('phone', val)}
          error={errors.phone}
        />
      </div>
      <SubWizardFooter
        onBack={onBack}
        onNext={onNext}
        nextLabel="Siguiente: Revisar Payload JSON →"
      />
    </div>
  );
};
