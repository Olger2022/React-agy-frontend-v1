import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FileText, Filter, Lock, LogIn, SearchX, X } from 'lucide-react';
import type { CustomerDto, InvoiceDto } from '../../../types';
import { Pagination } from '../../common/Pagination';
import { DataTableShell } from '../../common/table/DataTableShell';
import { Table, TableBody } from '../../common/table/Table';
import { TableToolbar } from '../../common/table/TableToolbar';
import { TableStateRow } from '../../common/TableStateRow';
import { Button } from '../../common/ui/Button';
import { buttonVariants } from '../../common/ui/buttonStyles';
import { InvoiceTableRow } from './InvoiceTableRow';
import { InvoicesTableHeader } from './InvoicesTableHeader';

interface InvoicesTableProps {
  invoices: InvoiceDto[];
  customers: CustomerDto[];
  selectedCustomerId: number | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  searchTerm: string;
  debouncedSearch?: string;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  pageSize: number;
  onSearchChange: (value: string) => void;
  onCustomerFilterChange: (customerId: number | null) => void;
  onClearFilters?: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onView: (invoice: InvoiceDto) => void;
  onEdit: (invoice: InvoiceDto) => void;
  onDelete: (invoice: InvoiceDto) => void;
}

const NUMBER_FORMAT = new Intl.NumberFormat('es');

export const InvoicesTable: React.FC<InvoicesTableProps> = ({
  invoices,
  customers,
  selectedCustomerId,
  isAuthenticated,
  isAdmin,
  loading,
  searchTerm,
  debouncedSearch,
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  onSearchChange,
  onCustomerFilterChange,
  onClearFilters,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onDelete,
}) => {
  const location = useLocation();
  const hasFilters = Boolean(debouncedSearch) || selectedCustomerId !== null;
  const hasSelectedCustomerInList =
    selectedCustomerId === null || customers.some((c) => c.id === selectedCustomerId);

  const handleClearFilters = () => {
    if (onClearFilters) {
      onClearFilters();
    } else {
      onSearchChange('');
      onCustomerFilterChange(null);
    }
  };

  const emptyState = !isAuthenticated
    ? {
        icon: <Lock className="w-6 h-6" />,
        title: 'Autenticación requerida',
        text: 'Debes iniciar sesión para consultar las facturas registradas.',
        action: (
          <NavLink
            to="/login"
            state={{ from: `${location.pathname}${location.search}` }}
            className={buttonVariants({ variant: 'primary', size: 'sm' })}
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Iniciar Sesión</span>
          </NavLink>
        ),
      }
    : hasFilters
      ? {
          icon: <SearchX className="w-6 h-6" />,
          title: 'Sin facturas coincidentes',
          text: debouncedSearch
            ? `No se encontraron facturas para «${debouncedSearch}».`
            : 'El cliente seleccionado aún no tiene facturas registradas.',
          action: (
            <Button variant="secondary" size="xs" onClick={handleClearFilters}>
              Limpiar filtros
            </Button>
          ),
        }
      : {
          icon: <FileText className="w-6 h-6" />,
          title: 'Sin facturas registradas',
          text: 'Aún no hay facturas creadas en el sistema.',
          action: undefined,
        };

  return (
    <DataTableShell
      toolbar={
        <div className="space-y-3">
          <TableToolbar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            searchPlaceholder="Buscar por número de factura, descripción o cliente…"
            summaryText={
              <span className="tabular-nums">
                {NUMBER_FORMAT.format(totalElements)}{' '}
                {totalElements === 1 ? 'factura' : 'facturas'}{' '}
                {hasFilters
                  ? totalElements === 1
                    ? 'encontrada'
                    : 'encontradas'
                  : 'en total'}
              </span>
            }
          />
          {isAuthenticated && (
            <div className="px-4 pb-3 flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="invoice-customer-filter"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <Filter className="w-3.5 h-3.5 text-indigo-500" aria-hidden="true" />
                <span>Filtrar por cliente:</span>
              </label>
              <select
                id="invoice-customer-filter"
                value={selectedCustomerId ?? ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  onCustomerFilterChange(raw ? Number(raw) : null);
                }}
                className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 px-3 py-1.5 max-w-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Todos los clientes</option>
                {!hasSelectedCustomerInList && selectedCustomerId !== null && (
                  <option value={selectedCustomerId}>Cliente #{selectedCustomerId}</option>
                )}
                {customers.map((c) => (
                  <option key={c.id} value={c.id ?? ''}>
                    #{c.id} — {c.name} {c.lastname}
                  </option>
                ))}
              </select>
              {selectedCustomerId !== null && (
                <button
                  type="button"
                  onClick={() => onCustomerFilterChange(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/70 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                  <span>Ver todos</span>
                </button>
              )}
            </div>
          )}
        </div>
      }
      footer={
        isAuthenticated ? (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={pageSize}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            loading={loading}
          />
        ) : undefined
      }
    >
      <Table>
        <InvoicesTableHeader />
        <TableBody>
          {loading || invoices.length === 0 ? (
            <TableStateRow
              colSpan={7}
              loading={loading}
              loadingText="Cargando facturas…"
              emptyIcon={emptyState.icon}
              emptyTitle={emptyState.title}
              emptyText={emptyState.text}
              emptyAction={emptyState.action}
            />
          ) : (
            invoices.map((invoice) => (
              <InvoiceTableRow
                key={invoice.id}
                invoice={invoice}
                isAdmin={isAdmin}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </TableBody>
      </Table>
    </DataTableShell>
  );
};
