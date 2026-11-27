import React, { useState } from 'react';
import { Save } from 'lucide-react';
import { extractErrorMessage } from '../../../api/client';
import { getUserSchema } from '../../../schemas/user.schema';
import { validateWithZod } from '../../../schemas/validation';
import type { UserDto } from '../../../types';
import { AlertBanner } from '../../common/AlertBanner';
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
  const [roles, setRoles] = useState<string[]>(
    initialData?.roles?.length ? initialData.roles : ['ROLE_USER']
  );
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
    const validation = validateWithZod(getUserSchema(isEditing), {
      ...(initialData?.id ? { id: initialData.id } : {}),
      name,
      email,
      password,
      roles,
    });

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);

    const trimmedPassword = (validation.data.password ?? '').trim();
    const payload: UserDto = {
      ...(initialData?.id ? { id: initialData.id } : {}),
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
    <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 overflow-y-auto">
      {apiError && <AlertBanner variant="error">{apiError}</AlertBanner>}

      <FormField
        label="Nombre Completo *"
        name="user-name"
        placeholder="Ej. Roberto Guzmán"
        value={name}
        onChange={(val) => {
          setName(val);
          clearFieldError('name');
        }}
        error={errors.name}
        focusColor="amber"
      />

      <FormField
        label="Correo Electrónico *"
        name="user-email"
        type="email"
        placeholder="roberto.guzman@example.com"
        value={email}
        onChange={(val) => {
          setEmail(val);
          clearFieldError('email');
        }}
        error={errors.email}
        focusColor="amber"
      />

      <FormField
        label={isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña de Acceso *'}
        name="user-password"
        type="password"
        placeholder={isEditing ? 'Dejar en blanco para conservar actual' : 'Mínimo 6 caracteres'}
        value={password}
        onChange={(val) => {
          setPassword(val);
          clearFieldError('password');
        }}
        error={errors.password}
        helperText={
          isEditing
            ? 'Déjalo vacío si no deseas modificar la contraseña existente.'
            : 'El backend de Spring Boot la cifrará con BCrypt antes de almacenarla.'
        }
        focusColor="amber"
      />

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Tipo de Usuario y Roles Asignados *
        </label>
        <RoleSelector
          roles={roles}
          onChange={(nextRoles) => {
            setRoles(nextRoles);
            clearFieldError('roles');
          }}
          error={errors.roles}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          <span>
            {submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Registrar Usuario'}
          </span>
        </button>
      </div>
    </form>
  );
};
