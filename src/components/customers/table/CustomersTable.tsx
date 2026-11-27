import React from 'react';
import type { CustomerDto } from '../../../types';
import { Pagination } from '../../common/Pagination';
import { DataTableShell } from '../../common/table/DataTableShell';
import { Table, TableBody } from '../../common/table/Table';
import { TableToolbar } from '../../common/table/TableToolbar';
import { TableStateRow } from '../../common/TableStateRow';
import { CustomerTableRow } from './CustomerTableRow';
import { CustomersTableHeader } from './CustomersTableHeader';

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

  return (
    <DataTableShell
      compact={compact}
      toolbar={
        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          searchPlaceholder="Buscar por nombre, apellido, correo o teléfono..."
          compact={compact}
          summaryText={
            <>
              {totalElements} {totalElements === 1 ? 'cliente' : 'clientes'}{' '}
              {debouncedSearch ? 'encontrados' : 'en total'}
            </>
          }
        />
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
        <CustomersTableHeader isAdmin={isAdmin} compact={compact} />
        <TableBody>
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
        </TableBody>
      </Table>
    </DataTableShell>
  );
};
