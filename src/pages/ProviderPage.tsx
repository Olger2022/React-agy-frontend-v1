import React, { useState } from 'react';
import { Card } from '../components/common/ui/Card';
import { DataTableShell } from '../components/common/table/DataTableShell';
import { Table, TableHead, TableHeaderRow, TableHeaderCell, TableBody, TableRow, TableCell } from '../components/common/table/Table';
import { Button } from '../components/common/ui/Button';
import { Plus } from 'lucide-react';
import ProviderModal, { type Provider } from '../components/providers/ProviderModal';

/**
 * ProviderPage – muestra una tabla simple de proveedores y permite crear/editar
 * mediante un modal. Los datos son mockeados para la fase inicial; luego
 * deberán conectarse a la API y al store correspondiente.
 */
const ProviderPage: React.FC = () => {
  const [providers, setProviders] = useState<Provider[]>([
    { id: 1, name: 'Proveedor A', email: 'a@proveedor.com' },
    { id: 2, name: 'Proveedor B', email: 'b@proveedor.com' },
  ]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Provider | null>(null);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (provider: Provider) => {
    setEditing(provider);
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const saveProvider = (provider: Provider) => {
    if (editing) {
      setProviders((prev) => prev.map((p) => (p.id === provider.id ? provider : p)));
    } else {
      const newProvider: Provider = { ...provider, id: Date.now() };
      setProviders((prev) => [...prev, newProvider]);
    }
    closeModal();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Card className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Proveedores</h1>
          <Button variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
            Nuevo Proveedor
          </Button>
        </div>
        <DataTableShell>
          <Table>
            <TableHead>
              <TableHeaderRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Nombre</TableHeaderCell>
                <TableHeaderCell>Email</TableHeaderCell>
                <TableHeaderCell align="right">Acciones</TableHeaderCell>
              </TableHeaderRow>
            </TableHead>
            <TableBody>
              {providers.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.id}</TableCell>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>{p.email}</TableCell>
                  <TableCell align="right">
                    <Button variant="secondary" size="sm" onClick={() => openEdit(p)}>
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DataTableShell>
      </Card>
      <ProviderModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={saveProvider}
        initialData={editing}
      />
    </div>
  );
};

export default ProviderPage;
