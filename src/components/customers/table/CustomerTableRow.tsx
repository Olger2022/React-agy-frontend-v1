import React, { memo } from 'react';
import { Mail, Phone } from 'lucide-react';
import type { CustomerDto } from '../../../types';
import { ContactCell } from '../../common/table/ContactCell';
import { TableCell, TableRow } from '../../common/table/Table';
import { TableActionButtons } from '../../common/TableActionButtons';

interface CustomerTableRowProps {
  customer: CustomerDto;
  isAdmin: boolean;
  onEdit: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
}

function getInitials(name: string, lastname: string): string {
  const first = name.trim().charAt(0).toUpperCase();
  const last = lastname.trim().charAt(0).toUpperCase();
  return `${first}${last}` || '?';
}

export const CustomerTableRow: React.FC<CustomerTableRowProps> = memo(
  ({ customer, isAdmin, onEdit, onDelete }) => {
    const fullName = `${customer.name} ${customer.lastname}`.trim();
    const initials = getInitials(customer.name, customer.lastname);

    return (
      <TableRow>
        <TableCell className="whitespace-nowrap">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-[11px] font-medium tabular-nums">
            #{customer.id}
          </span>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 font-bold text-xs flex items-center justify-center shrink-0"
            >
              {initials}
            </div>
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {fullName}
            </span>
          </div>
        </TableCell>
        <TableCell>
          <ContactCell icon={Mail} value={customer.email} copyable />
        </TableCell>
        <TableCell className="whitespace-nowrap">
          <ContactCell
            icon={Phone}
            value={customer.phone}
            emptyFallback={
              <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                No registrado
              </span>
            }
          />
        </TableCell>
        <TableCell className="max-w-xs">
          {customer.description ? (
            <p
              title={customer.description}
              className="text-xs text-slate-600 dark:text-slate-300 truncate"
            >
              {customer.description}
            </p>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic">
              Sin descripción
            </span>
          )}
        </TableCell>
        {isAdmin && (
          <TableCell align="right">
            <TableActionButtons
              onEdit={() => onEdit(customer)}
              onDelete={() => onDelete(customer)}
              editTitle={`Editar cliente ${fullName}`}
              deleteTitle={`Eliminar cliente ${fullName}`}
            />
          </TableCell>
        )}
      </TableRow>
    );
  }
);
