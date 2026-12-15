import React, { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { FileText, Mail, Phone } from 'lucide-react';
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
        <TableCell align="right">
          <div className="flex items-center justify-end gap-2">
            <NavLink
              to={`/invoices?customerId=${customer.id}`}
              title={`Ver facturas de ${fullName}`}
              aria-label={`Ver facturas de ${fullName}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200/80 dark:border-emerald-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-95"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Facturas</span>
            </NavLink>
            {isAdmin && (
              <TableActionButtons
                onEdit={() => onEdit(customer)}
                onDelete={() => onDelete(customer)}
                editTitle={`Editar cliente ${fullName}`}
                deleteTitle={`Eliminar cliente ${fullName}`}
              />
            )}
          </div>
        </TableCell>
      </TableRow>
    );
  }
);
