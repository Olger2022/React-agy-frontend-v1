import React, { lazy, Suspense, useCallback, useState } from 'react';
import { RefreshCw, UserPlus, Users } from 'lucide-react';
import { extractErrorMessage } from '../services/apis';
import { AlertBanner } from '../components/common/AlertBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/ui/Button';
import { CustomersTable } from '../components/customers/table/CustomersTable';
import { usePaginatedCustomers } from '../hooks/usePaginatedCustomers';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { CustomerDto } from '../types';

const loadCustomerModal = () =>
  import('../components/customers/modal/CustomerModal').then((m) => ({
    default: m.CustomerModal,
  }));

const CustomerModal = lazy(loadCustomerModal);

const preloadCustomerModal = () => {
  void loadCustomerModal();
};

export const CustomersPage: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const checkingSession = useAuthStore((state) => state.checkingSession);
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
    error,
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

  const selectedCustomerId = selectedCustomer?.id;

  const handleOpenCreate = useCallback(() => {
    setSelectedCustomer(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((customer: CustomerDto) => {
    setSelectedCustomer(customer);
    setModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setSelectedCustomer(null);
  }, []);

  const handleSaveCustomer = useCallback(
    async (data: CustomerDto) => {
      if (selectedCustomerId) {
        await updateCustomer(selectedCustomerId, data);
      } else {
        await createCustomer(data);
      }
    },
    [selectedCustomerId, updateCustomer, createCustomer]
  );

  const handleRequestDelete = useCallback(
    (customer: CustomerDto) => {
      if (!isAdmin) {
        showToast(
          'Solo los administradores tienen permisos para eliminar clientes.',
          'warning',
          'Permiso Denegado',
          5000
        );
        return;
      }
      setCustomerToDelete(customer);
      setConfirmOpen(true);
    },
    [isAdmin, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!customerToDelete?.id) return;

    setDeleting(true);
    try {
      await deleteCustomer(customerToDelete);
      setConfirmOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      setConfirmOpen(false);
      setCustomerToDelete(null);
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar cliente');
    } finally {
      setDeleting(false);
    }
  }, [customerToDelete, deleteCustomer, showToast]);

  const handleCancelDelete = useCallback(() => {
    setConfirmOpen(false);
    setCustomerToDelete(null);
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={<Users className="w-5 h-5" aria-hidden="true" />}
        title="Gestión de Clientes"
        subtitle="Consulta y administración organizada de la cartera de clientes."
        actions={
          <>
            <Button
              type="button"
              variant="emerald"
              size="sm"
              onClick={refresh}
              disabled={loading || !isAuthenticated}
              leftIcon={
                <RefreshCw
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                />
              }
            >
              Actualizar
            </Button>

            {isAdmin && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleOpenCreate}
                onMouseEnter={preloadCustomerModal}
                onFocus={preloadCustomerModal}
                leftIcon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
                className="px-4"
              >
                Nuevo Cliente
              </Button>
            )}
          </>
        }
      />

      {checkingSession ? null : !isAuthenticated ? (
        <AlertBanner variant="warning" title="Sesión Requerida">
          Inicia sesión desde el botón superior para consultar y gestionar los clientes registrados.
        </AlertBanner>
      ) : error ? (
        <AlertBanner variant="error" title="No se pudieron cargar los clientes">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <Button type="button" variant="secondary" size="xs" onClick={refresh}>
              Reintentar
            </Button>
          </div>
        </AlertBanner>
      ) : !isAdmin ? (
        <AlertBanner variant="info">
          Conectado con rol <strong>Usuario Estándar</strong>: Permiso de solo lectura. Puedes
          consultar los clientes y acceder a sus facturas, pero la creación y edición requieren
          permisos de <strong>Administrador</strong>.
        </AlertBanner>
      ) : null}

      <div onMouseEnter={isAdmin ? preloadCustomerModal : undefined}>
        <CustomersTable
          customers={customers}
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          loading={checkingSession || loading}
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
      </div>

      {isAdmin && modalOpen && (
        <Suspense fallback={null}>
          <CustomerModal
            isOpen={modalOpen}
            onClose={handleCloseModal}
            onSave={handleSaveCustomer}
            initialData={selectedCustomer}
          />
        </Suspense>
      )}

      {isAdmin && (
        <ConfirmDialog
          isOpen={confirmOpen}
          title="¿Eliminar cliente del sistema?"
          message={`Esta acción eliminará de forma irreversible el registro de "${customerToDelete?.name} ${customerToDelete?.lastname}" (${customerToDelete?.email}).`}
          confirmLabel="Eliminar definitivamente"
          cancelLabel="Cancelar"
          isLoading={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
};
