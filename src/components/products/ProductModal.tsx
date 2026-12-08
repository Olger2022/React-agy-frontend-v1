import React, { useId, useState } from 'react';
import { Save, Package } from 'lucide-react';
import { ModalShell } from '../common/ModalShell';
import { FormActions } from '../common/form/FormActions';

export interface ProductDto {
  id?: number | null;
  name: string;
  price?: number;
}

const ProductForm: React.FC<{
  initialData?: ProductDto | null;
  onSave: (product: ProductDto) => Promise<void>;
  onCancel: () => void;
}> = ({ initialData, onSave, onCancel }) => {
  const [name, setName] = useState(initialData?.name ?? '');
  const [submitting, setSubmitting] = useState(false);
  const nameId = useId();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSave({ ...(initialData ?? {}), name: name.trim() });
      onCancel();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div>
        <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Nombre del producto
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        />
      </div>
      <FormActions
        onCancel={onCancel}
        submitting={submitting}
        submitLabel={initialData?.id ? 'Guardar Cambios' : 'Registrar Producto'}
        accent="amber"
      />
    </form>
  );
};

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
      icon={
        isEditing ? (
          <Save className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Package className="w-4 h-4" aria-hidden="true" />
        )
      }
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
