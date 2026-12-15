import React, { useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { extractErrorMessage } from '../../../services/apis';
import {
  createUserSchema,
  DEFAULT_USER_ROLES,
  updateUserSchema,
} from '../../../schemas/user.schema';
import { validateWithZod } from '../../../schemas/validation';
import type { UserDto } from '../../../types';
import { AlertBanner } from '../../common/AlertBanner';
import { FormActions } from '../../common/form/FormActions';
import { FormField } from '../../common/FormField';
import { RoleSelector } from '../roles/RoleSelector';

interface UserFormProps {
  initialData?: UserDto | null;
  onSave: (user: UserDto) => Promise<void>;
  onCancel: () => void;
}

export const UserForm: React.FC<UserFormProps> = ({ initialData, onSave, onCancel }) => {
  const [name, setName] = useState(initialData?.name ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [roles, setRoles] = useState<string[]>(
    initialData?.roles?.length ? initialData.roles : DEFAULT_USER_ROLES
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const isEditing = !!initialData?.id;

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const focusFirstError = (nextErrors: Record<string, string>) => {
    if (nextErrors.name) nameRef.current?.focus();
    else if (nextErrors.email) emailRef.current?.focus();
    else if (nextErrors.password) passwordRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = isEditing
      ? validateWithZod(updateUserSchema, {
          id: initialData.id,
          name,
          email,
          password,
          roles,
        })
      : validateWithZod(createUserSchema, {
          name,
          email,
          password,
          roles,
        });

    if (!validation.success) {
      setErrors(validation.errors);
      focusFirstError(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);

    const trimmedPassword = (validation.data.password ?? '').trim();
    const payload: UserDto = {
      ...(isEditing && initialData?.id ? { id: initialData.id } : {}),
      name: validation.data.name,
      email: validation.data.email,
      roles: validation.data.roles,
      ...(trimmedPassword ? { password: trimmedPassword } : {}),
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

      <FormField
        ref={nameRef}
        label="Nombre Completo *"
        name="user-name"
        autoComplete="name"
        required
        placeholder="Ej. Roberto Guzmán…"
        value={name}
        onChange={(val) => {
          setName(val);
          clearFieldError('name');
        }}
        error={errors.name}
        focusColor="amber"
      />

      <FormField
        ref={emailRef}
        label="Correo Electrónico *"
        name="user-email"
        type="email"
        autoComplete="email"
        spellCheck={false}
        required
        placeholder="Ej. roberto.guzman@empresa.com…"
        value={email}
        onChange={(val) => {
          setEmail(val);
          clearFieldError('email');
        }}
        error={errors.email}
        focusColor="amber"
      />

      <FormField
        ref={passwordRef}
        label={isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña de Acceso *'}
        name="user-password"
        type={showPassword ? 'text' : 'password'}
        autoComplete="new-password"
        required={!isEditing}
        placeholder={isEditing ? 'Dejar en blanco para conservar la actual…' : 'Mínimo 6 caracteres…'}
        value={password}
        onChange={(val) => {
          setPassword(val);
          clearFieldError('password');
        }}
        error={errors.password}
        helperText={
          isEditing
            ? 'Déjalo vacío si no deseas modificar la contraseña existente.'
            : 'La contraseña se almacenará de forma segura y cifrada.'
        }
        focusColor="amber"
        rightElement={
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={showPassword}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        }
      />

      <RoleSelector
        roles={roles}
        onChange={(nextRoles) => {
          setRoles(nextRoles);
          clearFieldError('roles');
        }}
        error={errors.roles}
      />

      <FormActions
        onCancel={onCancel}
        submitting={submitting}
        submitLabel={isEditing ? 'Guardar Cambios' : 'Registrar Usuario'}
        accent="amber"
      />
    </form>
  );
};
