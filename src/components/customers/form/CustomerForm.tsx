import React, { useRef, useState } from 'react';
import { extractErrorMessage } from '../../../services/apis';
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

  const nameRef = useRef<HTMLInputElement>(null);
  const lastnameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const isEditing = !!initialData?.id;

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const focusFirstError = (nextErrors: Record<string, string>) => {
    if (nextErrors.name) nameRef.current?.focus();
    else if (nextErrors.lastname) lastnameRef.current?.focus();
    else if (nextErrors.email) emailRef.current?.focus();
    else if (nextErrors.phone) phoneRef.current?.focus();
    else if (nextErrors.description) descriptionRef.current?.focus();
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
      focusFirstError(validation.errors);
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
    <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 overflow-y-auto overscroll-contain">
      {apiError && <AlertBanner variant="error">{apiError}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          ref={nameRef}
          label="Nombre *"
          name="customer-name"
          autoComplete="given-name"
          required
          placeholder="Ej. Juan…"
          value={name}
          onChange={(val) => {
            setName(val);
            clearFieldError('name');
          }}
          error={errors.name}
        />

        <FormField
          ref={lastnameRef}
          label="Apellido *"
          name="customer-lastname"
          autoComplete="family-name"
          required
          placeholder="Ej. Pérez…"
          value={lastname}
          onChange={(val) => {
            setLastname(val);
            clearFieldError('lastname');
          }}
          error={errors.lastname}
        />
      </div>

      <FormField
        ref={emailRef}
        label="Correo Electrónico *"
        name="customer-email"
        type="email"
        autoComplete="email"
        spellCheck={false}
        required
        placeholder="Ej. juan.perez@example.com…"
        value={email}
        onChange={(val) => {
          setEmail(val);
          clearFieldError('email');
        }}
        error={errors.email}
      />

      <FormField
        ref={phoneRef}
        label="Teléfono (opcional)"
        name="customer-phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        spellCheck={false}
        placeholder="Ej. 555-0123…"
        value={phone}
        onChange={(val) => {
          setPhone(val);
          clearFieldError('phone');
        }}
        error={errors.phone}
      />

      <TextAreaField
        ref={descriptionRef}
        label="Descripción (opcional)"
        name="customer-description"
        maxLength={255}
        placeholder="Notas o descripción breve del cliente…"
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
