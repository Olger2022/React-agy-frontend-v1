import React from 'react';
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
  compact?: boolean;
  onEdit: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
}

export const UserTableRow: React.FC<UserTableRowProps> = ({
  user,
  isCurrentUser,
  compact = false,
  onEdit,
  onDelete,
}) => {
  return (
    <TableRow>
      <TableCell compact={compact} className="font-mono text-xs text-slate-400 dark:text-slate-500">
        #{user.id}
      </TableCell>
      <TableCell compact={compact}>
        <div className="flex items-center gap-2">
          <span
            className={`${
              compact ? 'font-medium' : 'font-semibold'
            } text-slate-900 dark:text-slate-100`}
          >
            {user.name}
          </span>
          {!compact && isCurrentUser && (
            <Badge variant="emerald" className="rounded-full font-bold">
              Tu Sesión
            </Badge>
          )}
        </div>
      </TableCell>
      <TableCell compact={compact}>
        <ContactCell icon={Mail} value={user.email} compact={compact} />
      </TableCell>
      <TableCell compact={compact}>
        <RoleBadge roles={user.roles} mode={compact ? 'chips' : 'summary'} />
      </TableCell>
      <TableCell compact={compact} align="right">
        <TableActionButtons
          onEdit={() => onEdit(user)}
          onDelete={() => onDelete(user)}
          editTitle="Modificar usuario y roles"
          deleteTitle={isCurrentUser ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
          disableDelete={isCurrentUser}
          accent="amber"
        />
      </TableCell>
    </TableRow>
  );
};
