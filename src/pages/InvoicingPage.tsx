import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { FilePlus2, FileText, RefreshCw } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { customerApi } from '../api/customer.api';
import { AlertBanner } from '../components/common/AlertBanner';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { PageHeader } from '../components/common/PageHeader';
import { Button } from '../components/common/ui/Button';
import { InvoicesTable } from '../components/invoices/table/InvoicesTable';
import { usePaginatedInvoices } from '../hooks/usePaginatedInvoices';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { CustomerDto, InvoiceDto } from '../types';

const loadInvoiceModal = () =>
  import('../components/invoices/modal/InvoiceModal').then((m) => ({
    default: m.InvoiceModal,
  }));

const loadInvoiceDetailModal = () =>
  import('../components/invoices/modal/InvoiceDetailModal').then((m) => ({
    default: m.InvoiceDetailModal,
  }));

const InvoiceModal = lazy(loadInvoiceModal);
const InvoiceDetailModal = lazy(loadInvoiceDetailModal);

const preloadInvoiceModal = () => {
  void loadInvoiceModal();
};

const preloadInvoiceDetailModal = () => {
  void loadInvoiceDetailModal();
};

export const InvoicingPage: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const checkingSession = useAuthStore((state) => state.checkingSession);
  const showToast = useToastStore((state) => state.showToast);

  const {
    invoices,
    currentPage,
    totalPages,
    totalElements,
    pageSize,
    searchTerm,
    debouncedSearch,
    customerId,
    loading,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    handleCustomerFilterChange,
    createInvoice,
    updateInvoice,
    deleteInvoice,
  } = usePaginatedInvoices({ isAuthenticated });

  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDto | null>(null);
  const [detailInvoice, setDetailInvoice] = useState<InvoiceDto | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;
    void customerApi
      .getAll()
      .then((list) => {
        if (!cancelled) {
          setCustomers(list);
        }
      })
      .catch(() => {
        // Non-blocking: table remains functional even if selector list fails
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const activeCustomers = isAuthenticated ? customers : [];

  const activeCustomer =
    customerId !== null ? activeCustomers.find((c) => c.id === customerId) ?? null : null;

  const selectedInvoiceId = selectedInvoice?.id;

  const handleOpenCreate = useCallback(() => {
    setSelectedInvoice(null);
    setFormModalOpen(true);
  }, []);

  const handleOpenView = useCallback((invoice: InvoiceDto) => {
    setDetailInvoice(invoice);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailInvoice(null);
  }, []);

  const handleOpenEdit = useCallback((invoice: InvoiceDto) => {
    setDetailInvoice(null);
    setSelectedInvoice(invoice);
    setFormModalOpen(true);
  }, []);

  const handleCloseFormModal = useCallback(() => {
    setFormModalOpen(false);
    setSelectedInvoice(null);
  }, []);

  const handleSaveInvoice = useCallback(
    async (data: InvoiceDto) => {
      if (selectedInvoiceId) {
        await updateInvoice(selectedInvoiceId, data);
      } else {
        await createInvoice(data);
      }
    },
    [selectedInvoiceId, updateInvoice, createInvoice]
  );

  const handleRequestDelete = useCallback(
    (invoice: InvoiceDto) => {
      if (!isAdmin) {
        showToast(
          'Solo los administradores tienen permisos para eliminar facturas.',
          'warning',
          'Permiso Denegado',
          5000
        );
        return;
      }
      setInvoiceToDelete(invoice);
      setConfirmOpen(true);
    },
    [isAdmin, showToast]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!invoiceToDelete?.id) return;

    setDeleting(true);
    try {
      await deleteInvoice(invoiceToDelete);
      setConfirmOpen(false);
      setInvoiceToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar factura');
    } finally {
      setDeleting(false);
    }
  }, [invoiceToDelete, deleteInvoice, showToast]);

  const handleCancelDelete = useCallback(() => {
    setConfirmOpen(false);
    setInvoiceToDelete(null);
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={<FileText className="w-5 h-5" aria-hidden="true" />}
        title={
          activeCustomer
            ? `Facturas de ${activeCustomer.name} ${activeCustomer.lastname}`
            : 'Sistema de Facturación'
        }
        subtitle={
          activeCustomer
            ? `Mostrando facturas asociadas al cliente #${activeCustomer.id} (${activeCustomer.email}).`
            : 'Consulta de facturas e ítems por cliente y administración centralizada.'
        }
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
                onMouseEnter={preloadInvoiceModal}
                onFocus={preloadInvoiceModal}
                leftIcon={<FilePlus2 className="w-4 h-4" aria-hidden="true" />}
                className="px-4"
              >
                Nueva Factura
              </Button>
            )}
          </>
        }
      />

      {checkingSession ? null : !isAuthenticated ? (
        <AlertBanner variant="warning" title="Sesión Requerida">
          Inicia sesión desde el botón superior para consultar las facturas registradas.
        </AlertBanner>
      ) : !isAdmin ? (
        <AlertBanner variant="info">
          Conectado con rol <strong>Usuario Estándar</strong>: Permiso de solo lectura. Puedes
          consultar las facturas de cada cliente y sus ítems, pero la creación, edición y
          eliminación requieren permisos de <strong>Administrador</strong>.
        </AlertBanner>
      ) : null}

      <div
        onMouseEnter={() => {
          preloadInvoiceDetailModal();
          if (isAdmin) preloadInvoiceModal();
        }}
      >
        <InvoicesTable
          invoices={invoices}
          customers={activeCustomers}
          selectedCustomerId={customerId}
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
          onCustomerFilterChange={handleCustomerFilterChange}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onView={handleOpenView}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      </div>

      {detailInvoice && (
        <Suspense fallback={null}>
          <InvoiceDetailModal
            isOpen={Boolean(detailInvoice)}
            invoice={detailInvoice}
            isAdmin={isAdmin}
            onClose={handleCloseDetail}
            onEdit={isAdmin ? handleOpenEdit : undefined}
          />
        </Suspense>
      )}

      {isAdmin && formModalOpen && (
        <Suspense fallback={null}>
          <InvoiceModal
            isOpen={formModalOpen}
            onClose={handleCloseFormModal}
            onSave={handleSaveInvoice}
            customers={activeCustomers}
            defaultCustomerId={customerId}
            initialData={selectedInvoice}
          />
        </Suspense>
      )}

      {isAdmin && (
        <ConfirmDialog
          isOpen={confirmOpen}
          title="¿Eliminar factura del sistema?"
          message={`Esta acción eliminará de forma irreversible la factura "${invoiceToDelete?.invoiceNumber}" y todos sus ítems asociados.`}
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

export default InvoicingPage;
