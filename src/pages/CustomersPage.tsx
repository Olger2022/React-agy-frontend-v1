import React, { useState } from 'react';
import { RefreshCw, UserPlus, Users } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { usePaginatedCustomers } from '../hooks/usePaginatedCustomers';
import type { CustomerDto } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { AlertBanner } from '../components/common/AlertBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { CustomerModal, CustomersTable } from '../components/customers';

export const CustomersPage: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const showToast = useToastStore((state) => state.showToast);

  const {
    customers,
    currentPage,
    totalPages,
    totalElements,
    pageSize,
    searchTerm,
    debouncedSearch,
    loading,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  } = usePaginatedCustomers({ isAuthenticated });

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState(false);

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
      await updateCustomer(selectedCustomer.id, data);
    } else {
      await createCustomer(data);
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
      await deleteCustomer(customerToDelete);
      setConfirmOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar cliente');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={<Users className="w-5 h-5" />}
        title="Gestión de Clientes"
        subtitle="Consulta y administración de clientes sincronizada con Spring Data JPA."
        actions={
          <>
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`}
              />
              <span>Actualizar</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Nuevo Cliente</span>
              </button>
            )}
          </>
        }
      />

      {!isAuthenticated ? (
        <AlertBanner variant="warning" title="Sesión Requerida">
          Inicia sesión desde el Asistente Wizard o el botón de Login para consultar los clientes
          protegidos por Spring Security.
        </AlertBanner>
      ) : !isAdmin ? (
        <AlertBanner variant="info">
          Conectado con rol <strong>ROLE_USER</strong>: Permiso de solo lectura. Edición y creación
          requieren <strong>ROLE_ADMIN</strong>.
        </AlertBanner>
      ) : null}

      <CustomersTable
        customers={customers}
        isAuthenticated={isAuthenticated}
        isAdmin={isAdmin}
        loading={loading}
        searchTerm={searchTerm}
        debouncedSearch={debouncedSearch}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        pageSize={pageSize}
        onSearchChange={handleSearchChange}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        onEdit={handleOpenEdit}
        onDelete={handleRequestDelete}
      />

      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCustomer}
        initialData={selectedCustomer}
      />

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
