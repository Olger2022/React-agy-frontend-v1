import React from 'react';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { FormField } from '../../common/FormField';

interface UserStepPasswordProps {
  password: string;
  error?: string;
  onChange: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const UserStepPassword: React.FC<UserStepPasswordProps> = ({
  password,
  error,
  onChange,
  onBack,
  onNext,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Establece la contraseña (mínimo 6 caracteres). El backend la cifrará con{' '}
        <code>BCryptPasswordEncoder</code> antes de persistirla en la base de datos H2.
      </p>
      <FormField
        label="Contraseña *"
        name="sub-user-password"
        type="password"
        placeholder="Mínimo 6 caracteres"
        value={password}
        onChange={onChange}
        error={error}
        focusColor="amber"
        className="max-w-sm"
      />
      <SubWizardFooter
        onBack={onBack}
        onNext={onNext}
        nextLabel="Siguiente: Confirmar Registro →"
        accent="amber"
      />
    </div>
  );
};
