import React from 'react';
import { Save, UserPlus } from 'lucide-react';
import type { UserDto } from '../../../types';
import { ModalShell } from '../../common/ModalShell';
import { UserForm } from '../form/UserForm';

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
  const isEditing = !!initialData?.id;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Modificar Usuario' : 'Registrar Nuevo Usuario'}
      subtitle={
        isEditing
          ? `Editando datos y roles de #${initialData?.id} (${initialData?.email})`
          : 'Crea una cuenta con rol estándar (ROLE_USER) por defecto'
      }
      icon={
        isEditing ? (
          <Save className="w-4 h-4" aria-hidden="true" />
        ) : (
          <UserPlus className="w-4 h-4" aria-hidden="true" />
        )
      }
      iconWrapperClassName="bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400"
    >
      <UserForm
        key={initialData?.id ?? 'new-user'}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
