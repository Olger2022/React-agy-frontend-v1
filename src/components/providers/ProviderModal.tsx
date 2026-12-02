import React, { useState, useEffect } from 'react';
import { Button } from '../common/ui/Button';
import RoleSelect, { RoleOption } from '../common/ui/RoleSelect';
import { ModalShell } from '../common/ui/ModalShell';

type Provider = {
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

export const ProviderModal: React.FC<ProviderModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setEmail(initialData.email);
    } else {
      setName('');
      setEmail('');
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const provider: Provider = { ...(initialData || {}), name, email };
    onSave(provider);
  };

  if (!isOpen) return null;

  return (
    <ModalShell onClose={onClose} title={initialData ? 'Editar Proveedor' : 'Crear Proveedor'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nombre</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded border px-2 py-1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded border px-2 py-1"
          />
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="secondary" onClick={onClose} type="button">Cancelar</Button>
          <Button variant="primary" type="submit">{initialData ? 'Guardar cambios' : 'Crear'}</Button>
        </div>
      </form>
    </ModalShell>
  );
};

export default ProviderModal;
