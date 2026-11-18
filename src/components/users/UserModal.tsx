import React, { useState, useEffect } from 'react';
import type { UserDto } from '../../types';
import { X, UserPlus, Save, AlertCircle } from 'lucide-react';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: UserDto) => Promise<void>;
  initialData?: UserDto | null;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [formData, setFormData] = useState<UserDto>({
    name: '',
    email: '',
    password: '',
    roles: ['ROLE_USER'],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;

  useEffect(() => {
    if (initialData) {
      setFormData({
        id: initialData.id,
        name: initialData.name,
        email: initialData.email,
        password: '', // do not display hashed password
        roles: initialData.roles || ['ROLE_USER'],
      });
    } else {
      setFormData({ name: '', email: '', password: '', roles: ['ROLE_USER'] });
    }
    setErrors({});
    setApiError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleToggleRole = (role: string) => {
    const current = formData.roles || [];
    if (current.includes(role)) {
      if (current.length === 1) return; // al menos 1 rol
      setFormData({ ...formData, roles: current.filter((r) => r !== role) });
    } else {
      setFormData({ ...formData, roles: [...current, role] });
    }
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.name.trim() || formData.name.length < 2 || formData.name.length > 50) {
      errs.name = 'El nombre debe tener entre 2 y 50 caracteres';
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      errs.email = 'Debe ingresar un email válido';
    }
    if (!isEditing && (!formData.password || formData.password.length < 6)) {
      errs.password = 'La contraseña es obligatoria y debe tener mínimo 6 caracteres';
    }
    if (isEditing && formData.password && formData.password.length < 6) {
      errs.password = 'La contraseña debe tener mínimo 6 caracteres si deseas cambiarla';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);
    try {
      await onSave(formData);
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Error al guardar usuario');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              {isEditing ? <Save className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing ? `Modificando ID #${initialData?.id}` : 'Creación con cifrado BCrypt y asignación RBAC'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {apiError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre Completo *</label>
            <input
              type="text"
              placeholder="Ej. Roberto Sánchez"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.name ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-amber-500'
              } bg-white`}
            />
            {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico *</label>
            <input
              type="email"
              placeholder="roberto.sanchez@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.email ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-amber-500'
              } bg-white`}
            />
            {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Contraseña {isEditing ? '(dejar en blanco para conservar actual)' : '*'}
            </label>
            <input
              type="password"
              placeholder={isEditing ? '••••••••' : 'Mínimo 6 caracteres'}
              value={formData.password || ''}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.password ? 'border-rose-300 focus:ring-rose-500' : 'border-slate-300 focus:ring-amber-500'
              } bg-white`}
            />
            {errors.password && <p className="text-[11px] text-rose-600 mt-1">{errors.password}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Roles del Sistema</label>
            <div className="grid grid-cols-2 gap-3">
              <label
                onClick={() => handleToggleRole('ROLE_USER')}
                className={`cursor-pointer p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                  formData.roles?.includes('ROLE_USER')
                    ? 'border-indigo-500 bg-indigo-50/50 text-indigo-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <span>ROLE_USER</span>
                <input
                  type="checkbox"
                  checked={formData.roles?.includes('ROLE_USER')}
                  readOnly
                  className="rounded text-indigo-600"
                />
              </label>

              <label
                onClick={() => handleToggleRole('ROLE_ADMIN')}
                className={`cursor-pointer p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                  formData.roles?.includes('ROLE_ADMIN')
                    ? 'border-amber-500 bg-amber-50/50 text-amber-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                <span>ROLE_ADMIN</span>
                <input
                  type="checkbox"
                  checked={formData.roles?.includes('ROLE_ADMIN')}
                  readOnly
                  className="rounded text-amber-600"
                />
              </label>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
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
