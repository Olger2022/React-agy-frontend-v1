import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { extractErrorMessage } from '../../../api/client';
import {
  customerSchema,
  customerStep1Schema,
  customerStep2Schema,
} from '../../../schemas/customer.schema';
import { validateWithZod } from '../../../schemas/validation';
import { useToastStore } from '../../../stores/useToastStore';
import type { CustomerDto } from '../../../types';
import { FormField } from '../../common/FormField';
import { SubWizardHeader } from '../../common/SubWizardHeader';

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
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ingresa el nombre y apellido del cliente (validación Zod + Jakarta: 2 a 50 caracteres).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Nombre *"
              name="sub-customer-name"
              placeholder="Ej. Roberto"
              value={formData.name}
              onChange={(val) => updateField('name', val)}
              error={subErrors.name}
            />
            <FormField
              label="Apellido *"
              name="sub-customer-lastname"
              placeholder="Ej. Morales"
              value={formData.lastname}
              onChange={(val) => updateField('lastname', val)}
              error={subErrors.lastname}
            />
          </div>
          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={handleStep1Next}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Siguiente: Datos de Contacto &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 2 && (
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
              value={formData.email}
              onChange={(val) => updateField('email', val)}
              error={subErrors.email}
            />
            <FormField
              label="Teléfono (opcional)"
              name="sub-customer-phone"
              placeholder="555-0199"
              value={formData.phone || ''}
              onChange={(val) => updateField('phone', val)}
              error={subErrors.phone}
            />
          </div>
          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setSubStep(1)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              &larr; Volver
            </button>
            <button
              type="button"
              onClick={handleStep2Next}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Siguiente: Revisar Payload JSON &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 3 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Verifica el objeto JSON que será enviado a <code>POST /api/customers</code>:
          </p>
          <pre className="p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 text-indigo-300 font-mono text-xs overflow-x-auto border border-slate-800">
            {JSON.stringify(formData, null, 2)}
          </pre>
          <div className="flex justify-between items-center pt-3">
            <button
              type="button"
              onClick={() => setSubStep(2)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              &larr; Volver a editar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Enviando a Spring Boot...' : 'Crear Cliente en Spring Boot'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
