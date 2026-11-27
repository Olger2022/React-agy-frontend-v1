import React, { useState } from 'react';
import { extractErrorMessage } from '../../../api/client';
import {
  createUserSchema,
  DEFAULT_USER_ROLES,
  userStep1Schema,
  userStep2Schema,
} from '../../../schemas/user.schema';
import { validateWithZod } from '../../../schemas/validation';
import { useToastStore } from '../../../stores/useToastStore';
import type { UserDto } from '../../../types';
import { SubWizardHeader } from '../../common/SubWizardHeader';
import { UserStepAccount } from './UserStepAccount';
import { UserStepConfirm } from './UserStepConfirm';
import { UserStepPassword } from './UserStepPassword';

interface UserSubWizardProps {
  onCreateUser: (data: UserDto) => Promise<UserDto>;
  onSuccess: () => void;
}

const USER_SUB_STEPS = [
  { number: 1, label: 'Cuenta' },
  { number: 2, label: 'Contraseña' },
  { number: 3, label: 'Confirmar' },
];

export const UserSubWizard: React.FC<UserSubWizardProps> = ({ onCreateUser, onSuccess }) => {
  const showToast = useToastStore((state) => state.showToast);

  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Omit<UserDto, 'id' | 'roles'>>({
    name: '',
    email: '',
    password: '',
  });
  const [subErrors, setSubErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: 'name' | 'email' | 'password', value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (subErrors[field]) {
      setSubErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleStep1Next = () => {
    const validation = validateWithZod(userStep1Schema, {
      name: formData.name,
      email: formData.email,
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      return;
    }
    setSubErrors({});
    setSubStep(2);
  };

  const handleStep2Next = () => {
    const validation = validateWithZod(userStep2Schema, {
      password: formData.password ?? '',
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      return;
    }
    setSubErrors({});
    setSubStep(3);
  };

  const handleSubmit = async () => {
    const validation = validateWithZod(createUserSchema, {
      name: formData.name,
      email: formData.email,
      password: formData.password ?? '',
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      showToast(
        'Revisa los campos requeridos antes de registrar el usuario.',
        'warning',
        'Validación Zod'
      );
      return;
    }

    setSubmitting(true);
    try {
      await onCreateUser(validation.data);
      setSubStep(1);
      setFormData({ name: '', email: '', password: '' });
      setSubErrors({});
      onSuccess();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al registrar usuario');
    } finally {
      setSubmitting(false);
    }
  };

  const previewPayload = {
    name: formData.name,
    email: formData.email,
    password: formData.password ? '••••••' : '',
    roles: DEFAULT_USER_ROLES,
  };

  return (
    <div className="mt-6 p-6 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 animate-fadeIn">
      <SubWizardHeader
        title="Asistente de Registro de Usuario"
        steps={USER_SUB_STEPS}
        currentStep={subStep}
        accent="amber"
      />

      {subStep === 1 && (
        <UserStepAccount
          name={formData.name}
          email={formData.email}
          errors={subErrors}
          onChange={updateField}
          onNext={handleStep1Next}
        />
      )}

      {subStep === 2 && (
        <UserStepPassword
          password={formData.password || ''}
          error={subErrors.password}
          onChange={(val) => updateField('password', val)}
          onBack={() => setSubStep(1)}
          onNext={handleStep2Next}
        />
      )}

      {subStep === 3 && (
        <UserStepConfirm
          roles={DEFAULT_USER_ROLES}
          previewPayload={previewPayload}
          submitting={submitting}
          onBack={() => setSubStep(2)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};
