import React from 'react';
import { FilePlus2, Save } from 'lucide-react';
import type { CustomerDto, InvoiceDto } from '../../../types';
import { ModalShell } from '../../common/ModalShell';
import { InvoiceForm } from '../form/InvoiceForm';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: InvoiceDto) => Promise<void>;
  customers: CustomerDto[];
  defaultCustomerId?: number | null;
  initialData?: InvoiceDto | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customers,
  defaultCustomerId,
  initialData,
}) => {
  const isEditing = !!initialData?.id;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Factura' : 'Nueva Factura'}
      subtitle={
        isEditing
          ? `Modificando ${initialData?.invoiceNumber} (ID #${initialData?.id})`
          : 'Crea una factura con sus ítems asociados a un cliente'
      }
      icon={
        isEditing ? (
          <Save className="w-4 h-4" aria-hidden="true" />
        ) : (
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
        )
      }
      maxWidthClassName="max-w-2xl"
    >
      <InvoiceForm
        key={initialData?.id ?? `new-invoice-${defaultCustomerId ?? 'all'}`}
        customers={customers}
        defaultCustomerId={defaultCustomerId}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
