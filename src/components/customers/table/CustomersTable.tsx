import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Lock, LogIn, SearchX, Users } from 'lucide-react';
import type { CustomerDto } from '../../../types';
import { Pagination } from '../../common/Pagination';
import { DataTableShell } from '../../common/table/DataTableShell';
import { Table, TableBody } from '../../common/table/Table';
import { TableToolbar } from '../../common/table/TableToolbar';
import { TableStateRow } from '../../common/TableStateRow';
import { Button } from '../../common/ui/Button';
import { buttonVariants } from '../../common/ui/buttonStyles';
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
  onSearchChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
}

const NUMBER_FORMAT = new Intl.NumberFormat('es');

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
  onSearchChange,
  onPageChange,
  onPageSizeChange,
  onEdit,
  onDelete,
}) => {
  const location = useLocation();
  const colSpan = 6;

  const emptyState = !isAuthenticated
    ? {
        icon: <Lock className="w-6 h-6" />,
        title: 'Autenticación requerida',
        text: 'Debes iniciar sesión para consultar y administrar la cartera de clientes.',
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
    : debouncedSearch
      ? {
          icon: <SearchX className="w-6 h-6" />,
          title: 'Sin coincidencias',
          text: `No se encontraron clientes para «${debouncedSearch}». Prueba con otro término o limpia el filtro.`,
          action: (
            <Button variant="secondary" size="xs" onClick={() => onSearchChange('')}>
              Limpiar búsqueda
            </Button>
          ),
        }
      : {
          icon: <Users className="w-6 h-6" />,
          title: 'Cartera de clientes vacía',
          text: 'Aún no hay clientes registrados en el sistema.',
          action: undefined,
        };

  return (
    <DataTableShell
      toolbar={
        <TableToolbar
          searchTerm={searchTerm}
          onSearchChange={onSearchChange}
          searchPlaceholder="Buscar por nombre, apellido, correo, teléfono o descripción…"
          summaryText={
            <span className="tabular-nums">
              {NUMBER_FORMAT.format(totalElements)}{' '}
              {totalElements === 1 ? 'cliente' : 'clientes'}{' '}
              {debouncedSearch
                ? totalElements === 1
                  ? 'encontrado'
                  : 'encontrados'
                : 'en total'}
            </span>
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
        <CustomersTableHeader />
        <TableBody>
          {loading || customers.length === 0 ? (
            <TableStateRow
              colSpan={colSpan}
              loading={loading}
              loadingText="Cargando clientes…"
              emptyIcon={emptyState.icon}
              emptyTitle={emptyState.title}
              emptyText={emptyState.text}
              emptyAction={emptyState.action}
            />
          ) : (
            customers.map((customer) => (
              <CustomerTableRow
                key={customer.id}
                customer={customer}
                isAdmin={isAdmin}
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
