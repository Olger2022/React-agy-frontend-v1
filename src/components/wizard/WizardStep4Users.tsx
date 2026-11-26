import React, { useState, useEffect } from 'react';
import { userApi } from '../../api/user.api';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { UserDto } from '../../types';
import { UserModal } from '../users/UserModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import {
  UserPlus,
  ShieldAlert,
  Edit2,
  Trash2,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  KeyRound,
  Send,
  Sparkles,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

interface Step4Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep4Users: React.FC<Step4Props> = ({ onNext, onPrev }) => {
  const { isAdmin, user: currentUser, login, checkSession } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Edit / Create modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);

  // Sub-wizard state for creating new user
  const [showSubWizard, setShowSubWizard] = useState<boolean>(false);
  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<UserDto>({
    name: '',
    email: '',
    password: '',
    roles: ['ROLE_USER'],
  });
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Styled Confirm Dialog state
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchUsers = async () => {
    if (!isAdmin) {
      setUsers([]);
      return;
    }
    setLoading(true);
    try {
      const data = await userApi.getAll();
      setUsers(data);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [isAdmin]);

  const handleOpenEdit = (user: UserDto) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleSaveUser = async (data: UserDto) => {
    if (selectedUser?.id) {
      const updated = await userApi.update(selectedUser.id, data);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      if (currentUser?.id === updated.id) {
        await checkSession();
      }
      showToast(
        `Usuario "${updated.name}" actualizado correctamente con sus nuevos permisos.`,
        'success',
        'Usuario Modificado',
        5000
      );
    } else {
      const created = await userApi.create(data);
      setUsers((prev) => [created, ...prev]);
      showToast(
        `Usuario "${created.name}" registrado exitosamente con roles [${created.roles?.join(', ')}].`,
        'success',
        'Usuario Creado',
        5000
      );
    }
  };

  const handleRequestDelete = (user: UserDto) => {
    if (currentUser?.id === user.id) {
      showToast(
        'Por seguridad, no puedes eliminar tu propio usuario activo.',
        'warning',
        'Acción Denegada',
        5000
      );
      return;
    }
    setUserToDelete(user);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete?.id) return;

    setDeleting(true);
    try {
      await userApi.delete(userToDelete.id);
      showToast(
        `Usuario "${userToDelete.name}" (${userToDelete.email}) eliminado correctamente.`,
        'success',
        'Usuario Eliminado',
        5000
      );
      setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
      setConfirmOpen(false);
      setUserToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleRole = (role: string) => {
    const currentRoles = formData.roles || [];
    if (currentRoles.includes(role)) {
      if (currentRoles.length === 1) return; // al menos 1 rol
      setFormData({ ...formData, roles: currentRoles.filter((r) => r !== role) });
    } else {
      setFormData({ ...formData, roles: [...currentRoles, role] });
    }
  };

  const handleSubWizardSubmit = async () => {
    setSubmitting(true);
    try {
      const created = await userApi.create(formData);
      showToast(
        `¡Usuario "${created.name}" registrado con éxito con roles [${created.roles?.join(', ')}]!`,
        'success',
        'Usuario Creado',
        5000
      );
      setUsers((prev) => [created, ...prev]);
      setShowSubWizard(false);
      setSubStep(1);
      setFormData({ name: '', email: '', password: '', roles: ['ROLE_USER'] });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear usuario');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Paso 4 de 5 (Solo ADMIN)
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Módulo de Usuarios y Roles (/api/users)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Gestión exclusiva para administradores. Creación y asignación de permisos del sistema.
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={fetchUsers}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refrescar</span>
              </button>

              <button
                onClick={() => {
                  setShowSubWizard(!showSubWizard);
                  setSubStep(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Usuario (Paso a Paso)'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Security Access Warning if not Admin */}
        {!isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base">Acceso Restringido (HTTP 403 Forbidden)</h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                  En <code>SecurityConfig.java</code>, la ruta <code>/api/users/**</code> requiere la autoridad <code>ROLE_ADMIN</code>.
                  {currentUser ? (
                    <> Tu usuario actual <strong>({currentUser.email})</strong> solo posee el rol <code>ROLE_USER</code>.</>
                  ) : (
                    <> No has iniciado sesión aún.</>
                  )}
                </p>
                <div className="mt-4">
                  <button
                    onClick={() => login({ email: 'admin@example.com', password: 'admin123' })}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Cambiar de perfil a ADMIN (admin@example.com)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUB-WIZARD FOR USER CREATION */}
        {showSubWizard && isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 animate-fadeIn">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-amber-200/60 dark:border-amber-800/60">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Asistente de Registro de Usuario y Roles</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className={`px-2 py-0.5 rounded ${subStep === 1 ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>1. Cuenta</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 2 ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>2. Contraseña</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 3 ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>3. Roles</span>
              </div>
            </div>

            {subStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Ingresa el nombre del usuario y su correo institucional.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      placeholder="Ej. Lucas Silva"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="lucas.silva@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    disabled={formData.name.trim().length < 2 || !formData.email.includes('@')}
                    onClick={() => setSubStep(2)}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Siguiente: Credenciales &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Establece la contraseña (mínimo 6 caracteres). El backend la cifrará con <code>BCryptPasswordEncoder</code> antes de persistirla en la base de datos H2.
                </p>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Contraseña *</label>
                  <input
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password || ''}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full max-w-sm px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-amber-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    required
                  />
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    onClick={() => setSubStep(1)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    &larr; Volver
                  </button>
                  <button
                    disabled={(formData.password?.length || 0) < 6}
                    onClick={() => setSubStep(3)}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Siguiente: Asignar Roles &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 3 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Selecciona si será un usuario común o un administrador, o ajusta los roles manualmente:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, roles: ['ROLE_USER'] })}
                    className={`cursor-pointer p-3.5 rounded-xl border-2 text-left transition-all ${
                      formData.roles?.includes('ROLE_USER') && !formData.roles?.includes('ROLE_ADMIN')
                        ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Usuario Común</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Solo lectura de clientes (ROLE_USER)</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, roles: ['ROLE_ADMIN', 'ROLE_USER'] })}
                    className={`cursor-pointer p-3.5 rounded-xl border-2 text-left transition-all ${
                      formData.roles?.includes('ROLE_ADMIN')
                        ? 'border-amber-500 dark:border-amber-400 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Administrador</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Control total de clientes y usuarios</p>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                  <label
                    className={`cursor-pointer p-3 rounded-xl border flex items-center justify-between transition-all ${
                      formData.roles?.includes('ROLE_USER')
                        ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-semibold">ROLE_USER</span>
                    <input
                      type="checkbox"
                      checked={formData.roles?.includes('ROLE_USER')}
                      onChange={() => handleToggleRole('ROLE_USER')}
                      className="rounded text-indigo-600"
                    />
                  </label>

                  <label
                    className={`cursor-pointer p-3 rounded-xl border flex items-center justify-between transition-all ${
                      formData.roles?.includes('ROLE_ADMIN')
                        ? 'border-amber-300 dark:border-amber-700 bg-amber-50/40 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-semibold">ROLE_ADMIN</span>
                    <input
                      type="checkbox"
                      checked={formData.roles?.includes('ROLE_ADMIN')}
                      onChange={() => handleToggleRole('ROLE_ADMIN')}
                      className="rounded text-amber-600"
                    />
                  </label>
                </div>

                <div className="flex justify-between items-center pt-3">
                  <button
                    onClick={() => setSubStep(2)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    &larr; Volver
                  </button>
                  <button
                    onClick={handleSubWizardSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Creando Usuario...' : 'Crear Usuario en Spring Boot'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Users Table */}
        {isAdmin && (
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Roles</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                      Cargando usuarios desde Spring Boot...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                      No se encontraron usuarios registrados.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-400 dark:text-slate-500">#{u.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{u.name}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{u.email}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {u.roles?.map((r) => (
                            <span
                              key={r}
                              className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                                r === 'ROLE_ADMIN'
                                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                  : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                              }`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(u)}
                            title="Modificar usuario y roles"
                            className="p-1.5 text-slate-500 hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRequestDelete(u)}
                            disabled={currentUser?.id === u.id}
                            title={currentUser?.id === u.id ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors disabled:opacity-20 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onPrev}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Paso Anterior</span>
          </button>

          <button
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <span>Continuar al Paso 5: Resumen & Vistas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* User Form Modal */}
      <UserModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedUser(null);
        }}
        onSave={handleSaveUser}
        initialData={selectedUser}
      />

      {/* Styled UI Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar usuario del sistema?"
        message={`Esta acción eliminará de forma irreversible la cuenta de "${userToDelete?.name}" (${userToDelete?.email}).`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setUserToDelete(null);
        }}
      />
    </div>
  );
};
