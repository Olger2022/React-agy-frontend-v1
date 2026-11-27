import React, { useEffect, useState } from 'react';
import { RefreshCw, UserCheck, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PageHeader } from '../components/common/PageHeader';
import { Badge } from '../components/common/ui/Badge';
import { Button } from '../components/common/ui/Button';
import { UserModal, UsersTable } from '../components/users';
import { AdminRestrictedState } from '../components/users/AdminRestrictedState';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserStore } from '../stores/useUserStore';
import type { UserDto } from '../types';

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
    return <AdminRestrictedState />;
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
        subtitle="Crea usuarios con rol estándar por defecto, modifica datos y roles existentes, y gestiona accesos al sistema."
        badge={
          <Badge variant="amber" className="text-[11px]">
            ADMIN ONLY
          </Badge>
        }
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={fetchUsers}
              disabled={loading}
              leftIcon={
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-600 dark:text-amber-400' : ''}`}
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
              leftIcon={<UserPlus className="w-4 h-4" />}
              className="px-4"
            >
              Crear Usuario
            </Button>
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
