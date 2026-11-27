import React from 'react';
import type { CustomerDto } from '../../../types';
import { SearchInput } from '../../common/SearchInput';
import { Pagination } from '../../common/Pagination';
import { TableStateRow } from '../../common/TableStateRow';
import { CustomerTableRow } from './CustomerTableRow';

interface CustomersTableProps {
  customers: CustomerDto[];
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  searchTerm: string;
  debouncedSearch?: string;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  pageSize: number;
  compact?: boolean;
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
}

export const CustomersTable: React.FC<CustomersTableProps> = ({
  customers,
  isAuthenticated,
  isAdmin,
  loading,
  searchTerm,
  debouncedSearch,
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  compact = false,
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}) => {
  const colSpan = isAdmin ? 5 : 4;
  const headerPad = compact ? 'px-4 py-3' : 'px-6 py-3.5';

  return (
    <div
      className={
        compact
          ? 'mt-6'
          : 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors'
      }
    >
      {/* Search Bar & Total Count */}
      <div
        className={
          compact
            ? 'flex items-center justify-between gap-4 mb-4'
            : 'p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4'
        }
      >
        <SearchInput
          value={searchTerm}
          onChange={onSearchChange}
          placeholder="Buscar por nombre, apellido, correo o teléfono..."
          className={compact ? 'max-w-sm' : ''}
        />
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {totalElements} {totalElements === 1 ? 'cliente' : 'clientes'}{' '}
          {debouncedSearch ? 'encontrados' : 'en total'}
        </div>
      </div>

      {/* Table Container */}
      <div
        className={
          compact ? 'rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden' : ''
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className={headerPad}>ID</th>
                <th className={headerPad}>{compact ? 'Nombre Completo' : 'Cliente'}</th>
                <th className={headerPad}>{compact ? 'Email' : 'Contacto'}</th>
                <th className={headerPad}>Teléfono</th>
                {isAdmin && <th className={`${headerPad} text-right`}>Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading || customers.length === 0 ? (
                <TableStateRow
                  colSpan={colSpan}
                  loading={loading}
                  loadingText="Cargando clientes desde Spring Boot..."
                  emptyText={
                    isAuthenticated
                      ? 'No se encontraron clientes coincidentes.'
                      : 'Debes iniciar sesión para consultar los clientes.'
                  }
                />
              ) : (
                customers.map((customer) => (
                  <CustomerTableRow
                    key={customer.id}
                    customer={customer}
                    isAdmin={isAdmin}
                    compact={compact}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {isAuthenticated && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={pageSize}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};
