import React, { useEffect, useState } from 'react';
import { KeyRound, RefreshCw, ShieldAlert, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../../api/client';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { useUserStore } from '../../stores/useUserStore';
import type { UserDto } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { UserModal, UsersTable, UserSubWizard } from '../users';
import { WizardStepHeader } from './WizardStepHeader';
import { WizardStepFooter } from './WizardStepFooter';

interface Step4Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep4Users: React.FC<Step4Props> = ({ onNext, onPrev }) => {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const currentUser = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const checkSession = useAuthStore((state) => state.checkSession);
  const showToast = useToastStore((state) => state.showToast);

  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const fetchUsersFromStore = useUserStore((state) => state.fetchUsers);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);
  const resetUsers = useUserStore((state) => state.reset);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);
  const [showSubWizard, setShowSubWizard] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = () => {
    if (!isAdmin) {
      resetUsers();
      return;
    }
    void fetchUsersFromStore();
  };

  useEffect(() => {
    if (!isAdmin) {
      resetUsers();
      return;
    }
    void fetchUsersFromStore();
  }, [isAdmin, fetchUsersFromStore, resetUsers]);

  const handleOpenEdit = (user: UserDto) => {
    setSelectedUser(user);
    setModalOpen(true);
  };

  const handleSaveUser = async (data: UserDto) => {
    if (selectedUser?.id) {
      const updated = await updateUser(selectedUser.id, data);
      if (currentUser?.id === updated.id) {
        await checkSession();
      }
    } else {
      await createUser(data);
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
      await deleteUser(userToDelete);
      setConfirmOpen(false);
      setUserToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <WizardStepHeader
          badgeText="Paso 4 de 5 (Solo ADMIN)"
          badgeClassName="bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
          title="Módulo de Usuarios y Roles (/api/users)"
          subtitle="Gestión exclusiva para administradores. Creación y asignación de permisos del sistema."
          actions={
            isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={fetchUsers}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>Refrescar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSubWizard((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Usuario (Paso a Paso)'}</span>
                </button>
              </>
            ) : undefined
          }
        />

        {!isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base">Acceso Restringido (HTTP 403 Forbidden)</h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                  En <code>SecurityConfig.java</code>, la ruta <code>/api/users/**</code> requiere
                  la autoridad <code>ROLE_ADMIN</code>.
                  {currentUser ? (
                    <>
                      {' '}
                      Tu usuario actual <strong>({currentUser.email})</strong> solo posee el rol{' '}
                      <code>ROLE_USER</code>.
                    </>
                  ) : (
                    <> No has iniciado sesión aún.</>
                  )}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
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

        {showSubWizard && isAdmin && (
          <UserSubWizard
            onCreateUser={createUser}
            onSuccess={() => setShowSubWizard(false)}
          />
        )}

        {isAdmin && (
          <UsersTable
            users={users}
            currentUserId={currentUser?.id}
            loading={loading}
            compact
            onEdit={handleOpenEdit}
            onDelete={handleRequestDelete}
          />
        )}

        <WizardStepFooter
          onPrev={onPrev}
          onNext={onNext}
          nextLabel="Continuar al Paso 5: Resumen & Vistas"
        />
      </div>

      <UserModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedUser(null);
        }}
        onSave={handleSaveUser}
        initialData={selectedUser}
      />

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
