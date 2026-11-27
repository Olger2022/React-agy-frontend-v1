import React, { useState } from 'react';
import { RefreshCw, UserPlus } from 'lucide-react';
import { extractErrorMessage } from '../../api/client';
import { usePaginatedCustomers } from '../../hooks/usePaginatedCustomers';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import type { CustomerDto } from '../../types';
import { AlertBanner } from '../common/AlertBanner';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Button } from '../common/ui/Button';
import { Card } from '../common/ui/Card';
import { CustomerModal, CustomersTable, CustomerSubWizard } from '../customers';
import { WizardStepFooter } from './WizardStepFooter';
import { WizardStepHeader } from './WizardStepHeader';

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
      <Card className="p-6 sm:p-8">
        <WizardStepHeader
          badgeText="Paso 3 de 5"
          title="Módulo de Clientes (/api/customers)"
          subtitle="Consulta de datos para cualquier usuario autenticado y creación/edición asistida para administradores."
          actions={
            <>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={refresh}
                disabled={loading}
                leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
                className="bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Refrescar
              </Button>

              {isAdmin && (
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setShowSubWizard((prev) => !prev)}
                  leftIcon={<UserPlus className="w-4 h-4" />}
                  className="font-medium"
                >
                  {showSubWizard ? 'Cerrar Asistente' : 'Nuevo Cliente (Paso a Paso)'}
                </Button>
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
      </Card>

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
