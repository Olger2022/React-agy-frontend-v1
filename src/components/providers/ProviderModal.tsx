import React, { useId, useState } from 'react';
import { Truck } from 'lucide-react';
import { Button } from '../common/ui/Button';
import { ModalShell } from '../common/ModalShell';

export type Provider = {
  id?: number;
  name: string;
  email: string;
};

type ProviderModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (provider: Provider) => void;
  initialData?: Provider | null;
};

const ProviderForm: React.FC<{
  initialData?: Provider | null;
  onClose: () => void;
  onSave: (provider: Provider) => void;
}> = ({ initialData, onClose, onSave }) => {
  const [name, setName] = useState(initialData?.name ?? '');
  const [email, setEmail] = useState(initialData?.email ?? '');
  const nameId = useId();
  const emailId = useId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const provider: Provider = { ...(initialData ?? {}), name: name.trim(), email: email.trim() };
    onSave(provider);
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4">
      <div>
        <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Nombre
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
      </div>
      <div>
        <label htmlFor={emailId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          spellCheck={false}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} type="button">
          Cancelar
        </Button>
        <Button variant="primary" type="submit">
          {initialData ? 'Guardar cambios' : 'Crear'}
        </Button>
      </div>
    </form>
  );
};

export const ProviderModal: React.FC<ProviderModalProps> = ({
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
      title={isEditing ? 'Editar Proveedor' : 'Crear Proveedor'}
      subtitle={isEditing ? `Modificando proveedor #${initialData?.id}` : 'Registro de proveedor'}
      icon={<Truck className="w-4 h-4" aria-hidden="true" />}
    >
      <ProviderForm
        key={initialData?.id ?? 'new-provider'}
        initialData={initialData}
        onClose={onClose}
        onSave={onSave}
      />
    </ModalShell>
  );
};

export default ProviderModal;
