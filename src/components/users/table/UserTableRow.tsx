import React from 'react';
import { Mail } from 'lucide-react';
import type { UserDto } from '../../../types';
import { TableActionButtons } from '../../common/TableActionButtons';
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
  const cellPad = compact ? 'px-4 py-3' : 'px-6 py-4';

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
      <td className={`${cellPad} font-mono text-xs text-slate-400 dark:text-slate-500`}>
        #{user.id}
      </td>
      <td className={cellPad}>
        <div className="flex items-center gap-2">
          <span
            className={`${
              compact ? 'font-medium' : 'font-semibold'
            } text-slate-900 dark:text-slate-100`}
          >
            {user.name}
          </span>
          {!compact && isCurrentUser && (
            <span className="text-[10px] px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-full font-bold border border-emerald-200 dark:border-emerald-800">
              Tu Sesión
            </span>
          )}
        </div>
      </td>
      <td className={cellPad}>
        {compact ? (
          <span className="text-xs text-slate-600 dark:text-slate-300">{user.email}</span>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>{user.email}</span>
          </div>
        )}
      </td>
      <td className={cellPad}>
        <RoleBadge roles={user.roles} mode={compact ? 'chips' : 'summary'} />
      </td>
      <td className={`${cellPad} text-right`}>
        <TableActionButtons
          onEdit={() => onEdit(user)}
          onDelete={() => onDelete(user)}
          editTitle="Modificar usuario y roles"
          deleteTitle={isCurrentUser ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
          disableDelete={isCurrentUser}
          accent="amber"
        />
      </td>
    </tr>
  );
};
