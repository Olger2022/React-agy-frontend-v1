import React, { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, UserCheck, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../services/apis';
import { AlertBanner } from '../components/common/AlertBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PageHeader } from '../components/common/PageHeader';
import { Badge } from '../components/common/ui/Badge';
import { Button } from '../components/common/ui/Button';
import { AdminRestrictedState } from '../components/users/AdminRestrictedState';
import { UsersTable } from '../components/users/table/UsersTable';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserStore } from '../stores/useUserStore';
import type { UserDto } from '../types';

const loadUserModal = () =>
  import('../components/users/modal/UserModal').then((m) => ({
    default: m.UserModal,
  }));

const UserModal = lazy(loadUserModal);

const preloadUserModal = () => {
  void loadUserModal();
};

export const UsersPage: React.FC = () => {
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const checkingSession = useAuthStore((state) => state.checkingSession);
  const currentUser = useAuthStore((state) => state.user);
  const checkSession = useAuthStore((state) => state.checkSession);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);

  const users = useUserStore((state) => state.users);
  const loading = useUserStore((state) => state.loading);
  const error = useUserStore((state) => state.error);
  const fetchUsersFromStore = useUserStore((state) => state.fetchUsers);
  const createUser = useUserStore((state) => state.createUser);
  const updateUser = useUserStore((state) => state.updateUser);
  const deleteUser = useUserStore((state) => state.deleteUser);

  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get('q') ?? '';

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const selectedUserId = selectedUser?.id;
  const currentUserId = currentUser?.id;
  const currentUserEmail = currentUser?.email;

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchParams(value ? { q: value } : {}, { replace: true });
    },
    [setSearchParams]
  );

  const fetchUsers = useCallback(() => {
    if (!isAdmin) return;
    void fetchUsersFromStore();
  }, [isAdmin, fetchUsersFromStore]);

  useEffect(() => {
    if (!isAdmin) return;
    void fetchUsersFromStore();
  }, [isAdmin, fetchUsersFromStore]);

  const handleOpenCreate = useCallback(() => {
    setSelectedUser(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((user: UserDto) => {
    setSelectedUser(user);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedUser(null);
  }, []);

  const handleSaveUser = useCallback(
    async (data: UserDto) => {
      if (selectedUserId) {
        const updated = await updateUser(selectedUserId, data);
        if (currentUserId === updated.id) {
          const emailChanged =
            (currentUserEmail ?? '').trim().toLowerCase() !== updated.email.trim().toLowerCase();
          if (emailChanged) {
            await logout();
            showToast(
              'Actualizaste tu correo electrónico. Inicia sesión nuevamente con tu nuevo correo.',
              'warning',
              'Vuelve a Iniciar Sesión',
              6000
            );
          } else {
            await checkSession({ silent: true });
          }
        }
      } else {
        await createUser(data);
      }
    },
    [selectedUserId, updateUser, currentUserId, currentUserEmail, logout, showToast, checkSession, createUser]
  );

  const handleRequestDelete = useCallback(
    (user: UserDto) => {
      if (currentUserId === user.id) {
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
    },
    [currentUserId, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!userToDelete?.id) return;

    setDeleting(true);
    try {
      await deleteUser(userToDelete);
      setConfirmOpen(false);
      setUserToDelete(null);
    } catch (err) {
      setConfirmOpen(false);
      setUserToDelete(null);
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  }, [userToDelete, deleteUser, showToast]);

  const handleCancelDelete = useCallback(() => {
    setConfirmOpen(false);
    setUserToDelete(null);
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.roles?.some((r) => r.toLowerCase().includes(q))
    );
  }, [users, searchTerm]);

  if (checkingSession) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse"
      >
        <div className="h-12 w-72 rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-64 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        <span className="sr-only">Verificando permisos…</span>
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminRestrictedState />;
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={<UserCheck className="w-5 h-5" aria-hidden="true" />}
        iconWrapperClassName="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400"
        title="Administración de Usuarios"
        subtitle="Crea cuentas de usuario, asigna roles de acceso y administra los permisos del sistema."
        badge={
          <Badge variant="amber" className="text-[11px]">
            Solo Administradores
          </Badge>
        }
        actions={
          <>
            <Button
              type="button"
              variant="emerald"
              size="sm"
              onClick={fetchUsers}
              disabled={loading}
              leftIcon={
                <RefreshCw
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                />
              }
            >
              Actualizar
            </Button>

            <Button
              type="button"
              variant="amber"
              size="sm"
              onClick={handleOpenCreate}
              onMouseEnter={preloadUserModal}
              onFocus={preloadUserModal}
              leftIcon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
              className="px-4"
            >
              Crear Usuario
            </Button>
          </>
        }
      />

      {error && (
        <AlertBanner variant="error" title="No se pudieron cargar los usuarios">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <Button type="button" variant="secondary" size="xs" onClick={fetchUsers}>
              Reintentar
            </Button>
          </div>
        </AlertBanner>
      )}

      <div onMouseEnter={preloadUserModal}>
        <UsersTable
          users={filteredUsers}
          currentUserId={currentUserId}
          loading={loading}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      </div>

      {modalOpen && (
        <Suspense fallback={null}>
          <UserModal
            isOpen={modalOpen}
            onClose={handleCloseModal}
            onSave={handleSaveUser}
            initialData={selectedUser}
          />
        </Suspense>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar usuario del sistema?"
        message={`Esta acción eliminará de forma irreversible la cuenta de "${userToDelete?.name}" (${userToDelete?.email}). Ya no podrá iniciar sesión en la aplicación.`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
};
