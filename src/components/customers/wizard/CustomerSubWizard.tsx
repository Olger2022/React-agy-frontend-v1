import React, { useState } from 'react';
import { extractErrorMessage } from '../../../api/client';
import {
  customerSchema,
  customerStep1Schema,
  customerStep2Schema,
} from '../../../schemas/customer.schema';
import { validateWithZod } from '../../../schemas/validation';
import { useToastStore } from '../../../stores/useToastStore';
import type { CustomerDto } from '../../../types';
import { SubWizardHeader } from '../../common/SubWizardHeader';
import { CustomerStepConfirm } from './CustomerStepConfirm';
import { CustomerStepContact } from './CustomerStepContact';
import { CustomerStepNames } from './CustomerStepNames';

const CUSTOMER_SUB_STEPS = [
  { number: 1, label: 'Nombres' },
  { number: 2, label: 'Contacto' },
  { number: 3, label: 'Confirmar' },
];

interface CustomerSubWizardProps {
  isAdmin: boolean;
  onCreateCustomer: (data: Omit<CustomerDto, 'id'>) => Promise<CustomerDto>;
  onSuccess: () => void;
}

export const CustomerSubWizard: React.FC<CustomerSubWizardProps> = ({
  isAdmin,
  onCreateCustomer,
  onSuccess,
}) => {
  const showToast = useToastStore((state) => state.showToast);

  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Omit<CustomerDto, 'id'>>({
    name: '',
    lastname: '',
    email: '',
    phone: '',
  });
  const [subErrors, setSubErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: keyof Omit<CustomerDto, 'id'>, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (subErrors[field]) {
      setSubErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleStep1Next = () => {
    const validation = validateWithZod(customerStep1Schema, {
      name: formData.name,
      lastname: formData.lastname,
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      return;
    }
    setSubErrors({});
    setSubStep(2);
  };

  const handleStep2Next = () => {
    const validation = validateWithZod(customerStep2Schema, {
      email: formData.email,
      phone: formData.phone ?? '',
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      return;
    }
    setSubErrors({});
    setSubStep(3);
  };

  const handleSubmit = async () => {
    if (!isAdmin) {
      showToast(
        'Operación restringida: Solo usuarios con rol ROLE_ADMIN pueden crear clientes.',
        'error',
        'Acción Denegada'
      );
      return;
    }

    const validation = validateWithZod(customerSchema, {
      name: formData.name,
      lastname: formData.lastname,
      email: formData.email,
      phone: formData.phone ?? '',
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      showToast('Revisa los datos del formulario antes de enviar.', 'warning', 'Validación Zod');
      return;
    }

    setSubmitting(true);
    try {
      const trimmedPhone = (validation.data.phone ?? '').trim();
      await onCreateCustomer({
        name: validation.data.name,
        lastname: validation.data.lastname,
        email: validation.data.email,
        phone: trimmedPhone || null,
      });
      setSubStep(1);
      setFormData({ name: '', lastname: '', email: '', phone: '' });
      setSubErrors({});
      onSuccess();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear cliente');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6 p-6 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border-2 border-indigo-200 dark:border-indigo-800 animate-fadeIn">
      <SubWizardHeader
        title="Asistente de Registro de Cliente"
        steps={CUSTOMER_SUB_STEPS}
        currentStep={subStep}
        accent="indigo"
      />

      {subStep === 1 && (
        <CustomerStepNames
          name={formData.name}
          lastname={formData.lastname}
          errors={subErrors}
          onChange={updateField}
          onNext={handleStep1Next}
        />
      )}

      {subStep === 2 && (
        <CustomerStepContact
          email={formData.email}
          phone={formData.phone || ''}
          errors={subErrors}
          onChange={updateField}
          onBack={() => setSubStep(1)}
          onNext={handleStep2Next}
        />
      )}

      {subStep === 3 && (
        <CustomerStepConfirm
          payload={formData}
          submitting={submitting}
          onBack={() => setSubStep(2)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
};
