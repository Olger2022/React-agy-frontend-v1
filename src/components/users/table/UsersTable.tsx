import React from 'react';
import { SearchX, UserCheck } from 'lucide-react';
import type { UserDto } from '../../../types';
import { DataTableShell } from '../../common/table/DataTableShell';
import { Table, TableBody } from '../../common/table/Table';
import { TableToolbar } from '../../common/table/TableToolbar';
import { TableStateRow } from '../../common/TableStateRow';
import { Button } from '../../common/ui/Button';
import { UserTableRow } from './UserTableRow';
import { UsersTableHeader } from './UsersTableHeader';

interface UsersTableProps {
  users: UserDto[];
  currentUserId?: number | null;
  loading: boolean;
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

const NUMBER_FORMAT = new Intl.NumberFormat('es');

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  currentUserId,
  loading,
  searchTerm = '',
  onSearchChange,
  onEdit,
  onDelete,
}) => {
  const hasSearch = searchTerm.trim().length > 0;

  return (
    <DataTableShell
      toolbar={
        onSearchChange ? (
          <TableToolbar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            searchPlaceholder="Buscar usuario por nombre, correo o rol…"
            focusColor="amber"
            summaryText={
              <span className="tabular-nums">
                {NUMBER_FORMAT.format(users.length)} usuario{users.length !== 1 ? 's' : ''}{' '}
                registrado{users.length !== 1 ? 's' : ''}
              </span>
            }
          />
        ) : undefined
      }
    >
      <Table>
        <UsersTableHeader />
        <TableBody>
          {loading || users.length === 0 ? (
            <TableStateRow
              colSpan={5}
              loading={loading}
              loadingText="Cargando usuarios…"
              emptyIcon={
                hasSearch ? <SearchX className="w-6 h-6" /> : <UserCheck className="w-6 h-6" />
              }
              emptyTitle={hasSearch ? 'Sin coincidencias' : 'Sin usuarios registrados'}
              emptyText={
                hasSearch
                  ? `No se encontraron usuarios para «${searchTerm.trim()}».`
                  : 'Crea el primer usuario para configurar el acceso al sistema.'
              }
              emptyAction={
                hasSearch && onSearchChange ? (
                  <Button variant="secondary" size="xs" onClick={() => onSearchChange('')}>
                    Limpiar búsqueda
                  </Button>
                ) : undefined
              }
            />
          ) : (
            users.map((user) => (
              <UserTableRow
                key={user.id}
                user={user}
                isCurrentUser={currentUserId === user.id}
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
