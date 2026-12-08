import React, { memo } from 'react';
import { Mail } from 'lucide-react';
import type { UserDto } from '../../../types';
import { ContactCell } from '../../common/table/ContactCell';
import { TableCell, TableRow } from '../../common/table/Table';
import { TableActionButtons } from '../../common/TableActionButtons';
import { Badge } from '../../common/ui/Badge';
import { RoleBadge } from '../roles/RoleBadge';

interface UserTableRowProps {
  user: UserDto;
  isCurrentUser: boolean;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

export const UserTableRow: React.FC<UserTableRowProps> = memo(
  ({ user, isCurrentUser, onEdit, onDelete }) => {
    const isAdminUser = user.roles?.includes('ROLE_ADMIN') ?? false;
    const initial = user.name.trim().charAt(0).toUpperCase() || '?';

    return (
      <TableRow>
        <TableCell className="whitespace-nowrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-[11px] font-medium tabular-nums">
            #{user.id}
          </span>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ring-1 ${
                isAdminUser
                  ? 'bg-amber-50 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 ring-amber-200/80 dark:ring-amber-800/60'
                  : 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 ring-indigo-200/70 dark:ring-indigo-800/60'
              }`}
            >
              {initial}
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {user.name}
              </span>
              {isCurrentUser && (
                <Badge variant="emerald" className="rounded-full font-bold shrink-0">
                  Tu Sesión
                </Badge>
              )}
            </div>
          </div>
        </TableCell>
        <TableCell>
          <ContactCell icon={Mail} value={user.email} copyable />
        </TableCell>
        <TableCell>
          <RoleBadge roles={user.roles} />
        </TableCell>
        <TableCell align="right">
          <TableActionButtons
            onEdit={() => onEdit(user)}
            onDelete={() => onDelete(user)}
            editTitle={`Modificar usuario ${user.name}`}
            deleteTitle={
              isCurrentUser
                ? 'No puedes eliminarte a ti mismo'
                : `Eliminar usuario ${user.name}`
            }
            disableDelete={isCurrentUser}
            accent="amber"
          />
        </TableCell>
      </TableRow>
    );
  }
);
