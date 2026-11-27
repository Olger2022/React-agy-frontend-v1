import React, { useEffect, useState } from 'react';
import { RefreshCw, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../../api/client';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { useUserStore } from '../../stores/useUserStore';
import type { UserDto } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Button } from '../common/ui/Button';
import { Card } from '../common/ui/Card';
import { UserModal, UsersTable, UserSubWizard } from '../users';
import { AdminSwitchCard } from './AdminSwitchCard';
import { WizardStepFooter } from './WizardStepFooter';
import { WizardStepHeader } from './WizardStepHeader';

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
      <Card className="p-6 sm:p-8">
        <WizardStepHeader
          badgeText="Paso 4 de 5 (Solo ADMIN)"
          badgeClassName="bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
          title="Módulo de Usuarios y Roles (/api/users)"
          subtitle="Gestión exclusiva para administradores. Creación y asignación de permisos del sistema."
          actions={
            isAdmin ? (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={fetchUsers}
                  disabled={loading}
                  leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
                  className="bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Refrescar
                </Button>

                <Button
                  type="button"
                  variant="amber"
                  size="md"
                  onClick={() => setShowSubWizard((prev) => !prev)}
                  leftIcon={<UserPlus className="w-4 h-4" />}
                  className="font-medium"
                >
                  {showSubWizard ? 'Cerrar Asistente' : 'Nuevo Usuario (Paso a Paso)'}
                </Button>
              </>
            ) : undefined
          }
        />

        {!isAdmin && (
          <AdminSwitchCard
            currentUserEmail={currentUser?.email}
            onSwitchToAdmin={() => void login({ email: 'admin@example.com', password: 'admin123' })}
          />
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
      </Card>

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
