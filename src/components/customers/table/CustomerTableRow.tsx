import React from 'react';
import { Mail, Phone } from 'lucide-react';
import type { CustomerDto } from '../../../types';
import { ContactCell } from '../../common/table/ContactCell';
import { TableCell, TableRow } from '../../common/table/Table';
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
  return (
    <TableRow>
      <TableCell compact={compact} className="font-mono text-xs text-slate-400 dark:text-slate-500">
        #{customer.id}
      </TableCell>
      <TableCell compact={compact}>
        <div className="font-semibold text-slate-900 dark:text-slate-100">
          {customer.name} {customer.lastname}
        </div>
      </TableCell>
      <TableCell compact={compact}>
        <ContactCell icon={Mail} value={customer.email} compact={compact} />
      </TableCell>
      <TableCell compact={compact}>
        <ContactCell
          icon={Phone}
          value={customer.phone}
          compact={compact}
          emptyFallback={
            compact ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">-</span>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                No registrado
              </span>
            )
          }
        />
      </TableCell>
      <TableCell compact={compact} className="max-w-xs">
        {customer.description ? (
          <p
            title={customer.description}
            className="text-xs text-slate-600 dark:text-slate-300 truncate"
          >
            {customer.description}
          </p>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 italic">
            {compact ? '-' : 'Sin descripción'}
          </span>
        )}
      </TableCell>
      {isAdmin && (
        <TableCell compact={compact} align="right">
          <TableActionButtons
            onEdit={() => onEdit(customer)}
            onDelete={() => onDelete(customer)}
            editTitle="Editar cliente"
            deleteTitle="Eliminar cliente"
          />
        </TableCell>
      )}
    </TableRow>
  );
};
