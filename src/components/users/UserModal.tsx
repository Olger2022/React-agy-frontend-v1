import React, { useState, useEffect } from 'react';
import { extractErrorMessage } from '../../api/client';
import type { UserDto } from '../../types';
import { X, UserPlus, Save, AlertCircle, ShieldCheck, UserCheck } from 'lucide-react';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: UserDto) => Promise<void>;
  initialData?: UserDto | null;
}

type RolePreset = 'standard' | 'admin' | 'custom';

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState<string[]>(['ROLE_USER']);
  const [preset, setPreset] = useState<RolePreset>('standard');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setEmail(initialData.email || '');
      setPassword(''); // Password blank on edit
      const initialRoles = initialData.roles || ['ROLE_USER'];
      setRoles(initialRoles);

      if (initialRoles.includes('ROLE_ADMIN') && initialRoles.includes('ROLE_USER')) {
        setPreset('admin');
      } else if (initialRoles.length === 1 && initialRoles[0] === 'ROLE_USER') {
        setPreset('standard');
      } else {
        setPreset('custom');
      }
    } else {
      setName('');
      setEmail('');
      setPassword('');
      setRoles(['ROLE_USER']);
      setPreset('standard');
    }
    setErrors({});
    setApiError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handlePresetChange = (selected: RolePreset) => {
    setPreset(selected);
    if (selected === 'standard') {
      setRoles(['ROLE_USER']);
    } else if (selected === 'admin') {
      setRoles(['ROLE_ADMIN', 'ROLE_USER']);
    }
  };

  const handleToggleRole = (role: string) => {
    setPreset('custom');
    if (roles.includes(role)) {
      if (roles.length === 1) return; // At least one role is required
      setRoles(roles.filter((r) => r !== role));
    } else {
      setRoles([...roles, role]);
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2 || name.trim().length > 50) {
      errs.name = 'El nombre debe tener entre 2 y 50 caracteres (Jakarta @Size)';
    }
    if (!email.trim() || !email.includes('@')) {
      errs.email = 'Debe ingresar un correo electrónico válido (Jakarta @Email)';
    }
    if (!isEditing && (!password || password.length < 6)) {
      errs.password = 'La contraseña es obligatoria para nuevos usuarios y debe tener mínimo 6 caracteres';
    }
    if (isEditing && password && password.length < 6) {
      errs.password = 'Si cambias la contraseña, debe contener al menos 6 caracteres';
    }
    if (roles.length === 0) {
      errs.roles = 'Debes asignar al menos un rol al usuario';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);

    const payload: UserDto = {
      ...(initialData?.id ? { id: initialData.id } : {}),
      name: name.trim(),
      email: email.trim(),
      roles: roles,
      ...(password.trim() ? { password: password.trim() } : {}),
    };

    try {
      await onSave(payload);
      onClose();
    } catch (err: unknown) {
      setApiError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 flex items-center justify-center font-bold">
              {isEditing ? <Save className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {isEditing ? 'Modificar Usuario' : 'Crear Nuevo Usuario'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEditing
                  ? `Editando datos y roles de #${initialData?.id} (${initialData?.email})`
                  : 'Registra un usuario asignando permisos de Administrador o Usuario común'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {apiError && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nombre Completo *</label>
            <input
              type="text"
              placeholder="Ej. Roberto Guzmán"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.name
                  ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 focus:ring-amber-500'
              } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
            />
            {errors.name && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Correo Electrónico *</label>
            <input
              type="email"
              placeholder="roberto.guzman@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.email
                  ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 focus:ring-amber-500'
              } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
            />
            {errors.email && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña de Acceso *'}
            </label>
            <input
              type="password"
              placeholder={isEditing ? 'Dejar en blanco para conservar actual' : 'Mínimo 6 caracteres'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.password
                  ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 focus:ring-amber-500'
              } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
            />
            {errors.password ? (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.password}</p>
            ) : isEditing ? (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                Déjalo vacío si no deseas modificar la contraseña existente.
              </p>
            ) : (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                El backend de Spring Boot la cifrará con BCrypt antes de almacenarla.
              </p>
            )}
          </div>

          {/* Role Selection Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Tipo de Usuario y Roles Asignados *
            </label>

            <div className="grid grid-cols-2 gap-2.5 mb-3">
              <button
                type="button"
                onClick={() => handlePresetChange('standard')}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  preset === 'standard'
                    ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Usuario Común</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Rol estándar: lectura de clientes.
                </p>
                <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
                  ROLE_USER
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePresetChange('admin')}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  preset === 'admin'
                    ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Administrador</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Acceso total: clientes y usuarios.
                </p>
                <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                  ROLE_ADMIN + USER
                </span>
              </button>
            </div>

            {/* Individual Role Checkboxes */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Configuración manual de roles:</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roles.includes('ROLE_USER')}
                    onChange={() => handleToggleRole('ROLE_USER')}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>ROLE_USER</span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={roles.includes('ROLE_ADMIN')}
                    onChange={() => handleToggleRole('ROLE_ADMIN')}
                    className="rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>ROLE_ADMIN</span>
                </label>
              </div>
            </div>
            {errors.roles && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{errors.roles}</p>}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Usuario'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
