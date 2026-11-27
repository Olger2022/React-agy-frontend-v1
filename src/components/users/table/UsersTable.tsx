import React from 'react';
import type { UserDto } from '../../../types';
import { DataTableShell } from '../../common/table/DataTableShell';
import { Table, TableBody } from '../../common/table/Table';
import { TableToolbar } from '../../common/table/TableToolbar';
import { TableStateRow } from '../../common/TableStateRow';
import { UserTableRow } from './UserTableRow';
import { UsersTableHeader } from './UsersTableHeader';

interface UsersTableProps {
  users: UserDto[];
  currentUserId?: number | null;
  loading: boolean;
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  compact?: boolean;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  currentUserId,
  loading,
  searchTerm = '',
  onSearchChange,
  compact = false,
  onEdit,
  onDelete,
}) => {
  return (
    <DataTableShell
      compact={compact}
      toolbar={
        !compact && onSearchChange ? (
          <TableToolbar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            searchPlaceholder="Buscar usuario por nombre, correo o rol..."
            focusColor="amber"
            summaryText={
              <>
                {users.length} usuario{users.length !== 1 ? 's' : ''} registrado
                {users.length !== 1 ? 's' : ''}
              </>
            }
          />
        ) : undefined
      }
    >
      <Table>
        <UsersTableHeader compact={compact} />
        <TableBody>
          {loading || users.length === 0 ? (
            <TableStateRow
              colSpan={5}
              loading={loading}
              loadingText="Cargando usuarios desde Spring Boot..."
              emptyText={
                compact
                  ? 'No se encontraron usuarios registrados.'
                  : 'No se encontraron usuarios coincidentes.'
              }
              spinnerColorClassName="text-amber-600 dark:text-amber-400"
            />
          ) : (
            users.map((user) => (
              <UserTableRow
                key={user.id}
                user={user}
                isCurrentUser={currentUserId === user.id}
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
