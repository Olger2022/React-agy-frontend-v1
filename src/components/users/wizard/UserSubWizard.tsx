import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { extractErrorMessage } from '../../../api/client';
import {
  createUserSchema,
  userStep1Schema,
  userStep2Schema,
  userStep3Schema,
} from '../../../schemas/user.schema';
import { validateWithZod } from '../../../schemas/validation';
import { useToastStore } from '../../../stores/useToastStore';
import type { UserDto } from '../../../types';
import { FormField } from '../../common/FormField';
import { SubWizardHeader } from '../../common/SubWizardHeader';
import { RoleBadge } from '../roles/RoleBadge';
import { RoleSelector } from '../roles/RoleSelector';

interface UserSubWizardProps {
  onCreateUser: (data: UserDto) => Promise<UserDto>;
  onSuccess: () => void;
}

const USER_SUB_STEPS = [
  { number: 1, label: 'Cuenta' },
  { number: 2, label: 'Contraseña' },
  { number: 3, label: 'Rol' },
  { number: 4, label: 'Confirmar' },
];

export const UserSubWizard: React.FC<UserSubWizardProps> = ({ onCreateUser, onSuccess }) => {
  const showToast = useToastStore((state) => state.showToast);

  const [subStep, setSubStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState<Omit<UserDto, 'id'> & { roles: string[] }>({
    name: '',
    email: '',
    password: '',
    roles: ['ROLE_USER'],
  });
  const [subErrors, setSubErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: 'name' | 'email' | 'password', value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (subErrors[field]) {
      setSubErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const updateRoles = (nextRoles: string[]) => {
    setFormData((prev) => ({ ...prev, roles: nextRoles }));
    if (subErrors.roles) {
      setSubErrors((prev) => ({ ...prev, roles: '' }));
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

  const handleStep3Next = () => {
    const validation = validateWithZod(userStep3Schema, {
      roles: formData.roles,
    });
    if (!validation.success) {
      setSubErrors(validation.errors);
      return;
    }
    setSubErrors({});
    setSubStep(4);
  };

  const handleSubmit = async () => {
    const validation = validateWithZod(createUserSchema, {
      name: formData.name,
      email: formData.email,
      password: formData.password ?? '',
      roles: formData.roles,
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
      setFormData({ name: '', email: '', password: '', roles: ['ROLE_USER'] });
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
    roles: formData.roles,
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
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ingresa el nombre del usuario y su correo institucional (validación Zod + Jakarta).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Nombre Completo *"
              name="sub-user-name"
              placeholder="Ej. Lucas Silva"
              value={formData.name}
              onChange={(val) => updateField('name', val)}
              error={subErrors.name}
              focusColor="amber"
            />
            <FormField
              label="Email *"
              name="sub-user-email"
              type="email"
              placeholder="lucas.silva@example.com"
              value={formData.email}
              onChange={(val) => updateField('email', val)}
              error={subErrors.email}
              focusColor="amber"
            />
          </div>
          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={handleStep1Next}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Siguiente: Credenciales &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 2 && (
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
            value={formData.password || ''}
            onChange={(val) => updateField('password', val)}
            error={subErrors.password}
            focusColor="amber"
            className="max-w-sm"
          />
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
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Siguiente: Rol y Permisos &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 3 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Selecciona si la nueva cuenta será un <strong>Usuario Común</strong> o un{' '}
            <strong>Administrador</strong> (con acceso total al sistema).
          </p>
          <RoleSelector
            roles={formData.roles}
            onChange={updateRoles}
            error={subErrors.roles}
            compact
          />
          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setSubStep(2)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              &larr; Volver
            </button>
            <button
              type="button"
              onClick={handleStep3Next}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              Siguiente: Confirmar Registro &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 4 && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-amber-200 dark:border-amber-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
            <span>Nivel de acceso seleccionado para la nueva cuenta:</span>
            <RoleBadge roles={formData.roles} mode="summary" />
          </div>

          <pre className="p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 text-amber-300 font-mono text-xs overflow-x-auto border border-slate-800">
            {JSON.stringify(previewPayload, null, 2)}
          </pre>

          <div className="flex justify-between items-center pt-3">
            <button
              type="button"
              onClick={() => setSubStep(3)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              &larr; Volver
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Registrando Usuario...' : 'Registrar Usuario en Spring Boot'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
