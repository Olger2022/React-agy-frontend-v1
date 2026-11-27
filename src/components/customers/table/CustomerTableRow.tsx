import React from 'react';
import { Mail, Phone } from 'lucide-react';
import type { CustomerDto } from '../../../types';
import { TableActionButtons } from '../../common/TableActionButtons';

interface CustomerTableRowProps {
  customer: CustomerDto;
  isAdmin: boolean;
  compact?: boolean;
  onEdit: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
}

export const CustomerTableRow: React.FC<CustomerTableRowProps> = ({
  customer,
  isAdmin,
  compact = false,
  onEdit,
  onDelete,
}) => {
  const cellPad = compact ? 'px-4 py-3' : 'px-6 py-4';

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
      <td className={`${cellPad} font-mono text-xs text-slate-400 dark:text-slate-500`}>
        #{customer.id}
      </td>
      <td className={cellPad}>
        <div className="font-semibold text-slate-900 dark:text-slate-100">
          {customer.name} {customer.lastname}
        </div>
      </td>
      <td className={cellPad}>
        {compact ? (
          <span className="text-xs text-slate-600 dark:text-slate-300">{customer.email}</span>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>{customer.email}</span>
          </div>
        )}
      </td>
      <td className={cellPad}>
        {customer.phone ? (
          compact ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">{customer.phone}</span>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>{customer.phone}</span>
            </div>
          )
        ) : compact ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">-</span>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 italic">No registrado</span>
        )}
      </td>
      {isAdmin && (
        <td className={`${cellPad} text-right`}>
          <TableActionButtons
            onEdit={() => onEdit(customer)}
            onDelete={() => onDelete(customer)}
            editTitle={compact ? 'Editar cliente (ROLE_ADMIN)' : 'Editar cliente'}
            deleteTitle={compact ? 'Eliminar cliente (ROLE_ADMIN)' : 'Eliminar cliente'}
          />
        </td>
      )}
    </tr>
  );
};
