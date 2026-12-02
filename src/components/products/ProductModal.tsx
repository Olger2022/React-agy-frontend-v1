import React from 'react';
import { Save, Package } from 'lucide-react';
import type { ProductDto } from '../../../types';
import { ModalShell } from '../../common/ModalShell';
import ProductForm from '../products/ProductForm';

export const ProductModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: ProductDto) => Promise<void>;
  initialData?: ProductDto | null;
}> = ({ isOpen, onClose, onSave, initialData }) => {
  const isEditing = !!initialData?.id;
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Modificar Producto' : 'Registrar Nuevo Producto'}
      subtitle={
        isEditing
          ? `Editando producto #${initialData?.id}`
          : 'Crea un nuevo producto para el catálogo'
      }
      icon={isEditing ? <Save className="w-4 h-4" /> : <Package className="w-4 h-4" />}
      iconWrapperClassName="bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400"
    >
      <ProductForm
        key={initialData?.id ?? 'new-product'}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
