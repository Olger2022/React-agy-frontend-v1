import React, { useState, useEffect } from 'react';
import { customerApi } from '../api/customer.api';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { CustomerDto } from '../types';
import { CustomerModal } from '../components/customers/CustomerModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  ShieldAlert,
  Phone,
  Mail,
} from 'lucide-react';

export const CustomersPage: React.FC = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);

  // Styled Confirm Dialog state
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchCustomers = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [isAuthenticated]);

  const handleOpenCreate = () => {
    setSelectedCustomer(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (customer: CustomerDto) => {
    setSelectedCustomer(customer);
    setModalOpen(true);
  };

  const handleSaveCustomer = async (data: CustomerDto) => {
    if (selectedCustomer?.id) {
      const updated = await customerApi.update(selectedCustomer.id, data);
      setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      showToast(
        `Cliente "${updated.name} ${updated.lastname}" modificado exitosamente.`,
        'success',
        'Cliente Modificado',
        5000
      );
    } else {
      const created = await customerApi.create(data);
      setCustomers((prev) => [created, ...prev]);
      showToast(
        `Cliente "${created.name} ${created.lastname}" creado con ID #${created.id}.`,
        'success',
        'Cliente Creado',
        5000
      );
    }
  };

  const handleRequestDelete = (customer: CustomerDto) => {
    if (!isAdmin) {
      showToast(
        'Solo los administradores (ROLE_ADMIN) tienen permisos para eliminar clientes.',
        'warning',
        'Permiso Denegado',
        5000
      );
      return;
    }
    setCustomerToDelete(customer);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete?.id) return;

    setDeleting(true);
    try {
      await customerApi.delete(customerToDelete.id);
      showToast(
        `El cliente "${customerToDelete.name} ${customerToDelete.lastname}" ha sido eliminado.`,
        'success',
        'Cliente Eliminado',
        5000
      );
      setCustomers((prev) => prev.filter((c) => c.id !== customerToDelete.id));
      setConfirmOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar cliente');
    } finally {
      setDeleting(false);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.lastname.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.phone && c.phone.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Gestión de Clientes</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Consulta y administración de clientes sincronizada con Spring Data JPA.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`} />
            <span>Actualizar</span>
          </button>

          {isAdmin && (
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nuevo Cliente</span>
            </button>
          )}
        </div>
      </div>

      {/* Role permission info */}
      {!isAuthenticated ? (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Sesión Requerida</p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              Inicia sesión desde el Asistente Wizard o el botón de Login para consultar los clientes protegidos por Spring Security.
            </p>
          </div>
        </div>
      ) : !isAdmin ? (
        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            Conectado con rol <strong>ROLE_USER</strong>: Permiso de solo lectura. Edición y creación requieren <strong>ROLE_ADMIN</strong>.
          </span>
        </div>
      ) : null}

      {/* Search and Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre, apellido, correo o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50/50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
            />
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Mostrando {filteredCustomers.length} de {customers.length} clientes
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3.5">ID</th>
                <th className="px-6 py-3.5">Cliente</th>
                <th className="px-6 py-3.5">Contacto</th>
                <th className="px-6 py-3.5">Teléfono</th>
                {isAdmin && <th className="px-6 py-3.5 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 text-xs">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-600 dark:text-indigo-400 mb-2" />
                    Cargando clientes de Spring Boot...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500 text-xs">
                    {isAuthenticated ? 'No se encontraron clientes coincidentes.' : 'Debes iniciar sesión para consultar los clientes.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400 dark:text-slate-500">#{c.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {c.name} {c.lastname}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        <span>{c.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {c.phone ? (
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                          <span>{c.phone}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500 italic">No registrado</span>
                      )}
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(c)}
                            title="Editar cliente"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRequestDelete(c)}
                            title="Eliminar cliente"
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Modal */}
      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCustomer}
        initialData={selectedCustomer}
      />

      {/* Styled UI Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar cliente del sistema?"
        message={`Esta acción eliminará de forma irreversible el registro de "${customerToDelete?.name} ${customerToDelete?.lastname}" (${customerToDelete?.email}).`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setCustomerToDelete(null);
        }}
      />
    </div>
  );
};
