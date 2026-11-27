import React, { useState } from 'react';
import { RefreshCw, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../../api/client';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { usePaginatedCustomers } from '../../hooks/usePaginatedCustomers';
import type { CustomerDto } from '../../types';
import { AlertBanner } from '../common/AlertBanner';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CustomerModal, CustomersTable, CustomerSubWizard } from '../customers';
import { WizardStepHeader } from './WizardStepHeader';
import { WizardStepFooter } from './WizardStepFooter';

interface Step3Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep3Customers: React.FC<Step3Props> = ({ onNext, onPrev }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const user = useAuthStore((state) => state.user);
  const showToast = useToastStore((state) => state.showToast);

  const {
    customers,
    currentPage,
    totalPages,
    totalElements,
    pageSize,
    searchTerm,
    loading,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  } = usePaginatedCustomers({ isAuthenticated, initialPageSize: 5 });

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);
  const [showSubWizard, setShowSubWizard] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleOpenEdit = (customer: CustomerDto) => {
    if (!isAdmin) {
      showToast(
        'Solo usuarios con rol ROLE_ADMIN pueden editar clientes (HTTP 403)',
        'warning',
        'Permiso Denegado'
      );
      return;
    }
    setSelectedCustomer(customer);
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (data: CustomerDto) => {
    if (selectedCustomer?.id == null) return;
    await updateCustomer(selectedCustomer.id, data);
  };

  const handleRequestDelete = (customer: CustomerDto) => {
    if (!isAdmin) {
      showToast(
        'Solo usuarios con rol ROLE_ADMIN pueden eliminar clientes (HTTP 403)',
        'warning',
        'Permiso Denegado'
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
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <WizardStepHeader
          badgeText="Paso 3 de 5"
          title="Módulo de Clientes (/api/customers)"
          subtitle="Consulta de datos para cualquier usuario autenticado y creación/edición asistida para administradores."
          actions={
            <>
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refrescar</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowSubWizard((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Cliente (Paso a Paso)'}</span>
                </button>
              )}
            </>
          }
        />

        {!isAuthenticated ? (
          <AlertBanner variant="warning" title="Requiere Autenticación (HTTP 401)" className="mt-6">
            Los endpoints de clientes están protegidos por Spring Security. Regresa al Paso 2 e
            inicia sesión como Administrador o Usuario Estándar.
          </AlertBanner>
        ) : !isAdmin ? (
          <AlertBanner variant="info" className="mt-6">
            Conectado como <strong>{user?.name} (ROLE_USER)</strong>: Tienes permiso de consulta
            (<code>GET</code>), pero los botones de creación, edición y eliminación están
            restringidos a <code>ROLE_ADMIN</code>.
          </AlertBanner>
        ) : null}

        {showSubWizard && isAdmin && (
          <CustomerSubWizard
            isAdmin={isAdmin}
            onCreateCustomer={createCustomer}
            onSuccess={() => setShowSubWizard(false)}
          />
        )}

        <CustomersTable
          customers={customers}
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          loading={loading}
          searchTerm={searchTerm}
          currentPage={currentPage}
          totalPages={totalPages}
          totalElements={totalElements}
          pageSize={pageSize}
          compact
          onSearchChange={handleSearchChange}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />

        <WizardStepFooter
          onPrev={onPrev}
          onNext={onNext}
          nextLabel="Continuar al Paso 4: Usuarios"
        />
      </div>

      <CustomerModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedCustomer(null);
        }}
        onSave={handleSaveEdit}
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
