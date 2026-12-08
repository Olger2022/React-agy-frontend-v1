import React from 'react';
import { Save, UserPlus } from 'lucide-react';
import type { CustomerDto } from '../../../types';
import { ModalShell } from '../../common/ModalShell';
import { CustomerForm } from '../form/CustomerForm';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: CustomerDto) => Promise<void>;
  initialData?: CustomerDto | null;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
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
      title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
      subtitle={
        isEditing ? `Modificando ID #${initialData?.id}` : 'Validación con Zod y Spring Validation'
      }
      icon={
        isEditing ? (
          <Save className="w-4 h-4" aria-hidden="true" />
        ) : (
          <UserPlus className="w-4 h-4" aria-hidden="true" />
        )
      }
    >
      <CustomerForm
        key={initialData?.id ?? 'new-customer'}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
