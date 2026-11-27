import React, { useEffect, useState } from 'react';
import { RefreshCw, ShieldAlert, UserCheck, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserStore } from '../stores/useUserStore';
import type { UserDto } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { UserModal, UsersTable } from '../components/users';

export const UsersPage: React.FC = () => {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const currentUser = useAuthStore((state) => state.user);
  const checkSession = useAuthStore((state) => state.checkSession);
  const showToast = useToastStore((state) => state.showToast);

  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const fetchUsersFromStore = useUserStore((state) => state.fetchUsers);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);

  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = () => {
    if (!isAdmin) return;
    void fetchUsersFromStore();
  };

  useEffect(() => {
    if (!isAdmin) return;
    void fetchUsersFromStore();
  }, [isAdmin, fetchUsersFromStore]);

  const handleOpenCreate = () => {
    setSelectedUser(null);
    setModalOpen(true);
  };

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
        'Por seguridad, no puedes eliminar tu propia cuenta de administrador activa.',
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

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Acceso Restringido (403 Forbidden)
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
          Esta vista está restringida exclusivamente a usuarios con rol <strong>ROLE_ADMIN</strong>.
          Inicia sesión con la cuenta de administrador para administrar usuarios y permisos.
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = searchTerm.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.roles?.some((r) => r.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={<UserCheck className="w-5 h-5" />}
        iconWrapperClassName="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400"
        title="Administración de Usuarios"
        subtitle="Crea usuarios con rol estándar o administrador, modifica datos y roles, y gestiona accesos al sistema."
        badge={
          <span className="px-2 py-0.5 text-[11px] font-semibold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 rounded border border-amber-200 dark:border-amber-800">
            ADMIN ONLY
          </span>
        }
        actions={
          <>
            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-600 dark:text-amber-400' : ''}`}
              />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Crear Usuario</span>
            </button>
          </>
        }
      />

      <UsersTable
        users={filteredUsers}
        currentUserId={currentUser?.id}
        loading={loading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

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
        message={`Esta acción eliminará de forma irreversible la cuenta de "${userToDelete?.name}" (${userToDelete?.email}). Ya no podrá iniciar sesión en la aplicación.`}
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
