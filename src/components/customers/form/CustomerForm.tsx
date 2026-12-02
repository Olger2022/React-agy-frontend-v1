import React, { useState } from 'react';
import { extractErrorMessage } from '../../../api/client';
import { customerSchema } from '../../../schemas/customer.schema';
import { validateWithZod } from '../../../schemas/validation';
import type { CustomerDto } from '../../../types';
import { AlertBanner } from '../../common/AlertBanner';
import { FormActions } from '../../common/form/FormActions';
import { FormField } from '../../common/FormField';
import { TextAreaField } from '../../common/TextAreaField';

interface CustomerFormProps {
  initialData?: CustomerDto | null;
  onSave: (customer: CustomerDto) => Promise<void>;
  onCancel: () => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(initialData?.name ?? '');
  const [lastname, setLastname] = useState(initialData?.lastname ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [phone, setPhone] = useState(initialData?.phone ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWithZod(customerSchema, {
      ...(initialData?.id != null ? { id: initialData.id } : {}),
      name,
      lastname,
      email,
      phone,
      description,
    });

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);
    const trimmedPhone = (validation.data.phone ?? '').trim();
    const trimmedDescription = (validation.data.description ?? '').trim();

    const payload: CustomerDto = {
      ...(initialData?.id != null ? { id: initialData.id } : {}),
      name: validation.data.name,
      lastname: validation.data.lastname,
      email: validation.data.email,
      phone: trimmedPhone || null,
      description: trimmedDescription || null,
    };

    try {
      await onSave(payload);
      onCancel();
    } catch (err: unknown) {
      setApiError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 overflow-y-auto">
      {apiError && <AlertBanner variant="error">{apiError}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Nombre *"
          name="customer-name"
          placeholder="Ej. Juan"
          value={name}
          onChange={(val) => {
            setName(val);
            clearFieldError('name');
          }}
          error={errors.name}
        />

        <FormField
          label="Apellido *"
          name="customer-lastname"
          placeholder="Ej. Pérez"
          value={lastname}
          onChange={(val) => {
            setLastname(val);
            clearFieldError('lastname');
          }}
          error={errors.lastname}
        />
      </div>

      <FormField
        label="Correo Electrónico *"
        name="customer-email"
        type="email"
        placeholder="juan.perez@example.com"
        value={email}
        onChange={(val) => {
          setEmail(val);
          clearFieldError('email');
        }}
        error={errors.email}
      />

      <FormField
        label="Teléfono (opcional)"
        name="customer-phone"
        placeholder="555-0123"
        value={phone}
        onChange={(val) => {
          setPhone(val);
          clearFieldError('phone');
        }}
        error={errors.phone}
      />

      <TextAreaField
        label="Descripción (opcional)"
        name="customer-description"
        placeholder="Notas o descripción breve del cliente (máx. 255 caracteres)"
        value={description}
        onChange={(val) => {
          setDescription(val);
          clearFieldError('description');
        }}
        error={errors.description}
        helperText={`${description.length}/255 caracteres`}
      />

      <FormActions
        onCancel={onCancel}
        submitting={submitting}
        submitLabel={isEditing ? 'Guardar Cambios' : 'Crear Cliente'}
      />
    </form>
  );
};
