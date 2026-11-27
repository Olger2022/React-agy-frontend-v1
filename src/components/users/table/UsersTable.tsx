import React from 'react';
import type { UserDto } from '../../../types';
import { SearchInput } from '../../common/SearchInput';
import { TableStateRow } from '../../common/TableStateRow';
import { UserTableRow } from './UserTableRow';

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
  const headerPad = compact ? 'px-4 py-3' : 'px-6 py-3.5';

  return (
    <div
      className={
        compact
          ? 'mt-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800'
          : 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors'
      }
    >
      {!compact && onSearchChange && (
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SearchInput
            value={searchTerm}
            onChange={onSearchChange}
            placeholder="Buscar usuario por nombre, correo o rol..."
            focusColor="amber"
          />
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {users.length} usuario{users.length !== 1 ? 's' : ''} registrado
            {users.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className={headerPad}>ID</th>
              <th className={headerPad}>{compact ? 'Nombre' : 'Usuario'}</th>
              <th className={headerPad}>{compact ? 'Email' : 'Correo'}</th>
              <th className={headerPad}>{compact ? 'Roles' : 'Rol y Permisos'}</th>
              <th className={`${headerPad} text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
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
          </tbody>
        </table>
      </div>
    </div>
  );
};
