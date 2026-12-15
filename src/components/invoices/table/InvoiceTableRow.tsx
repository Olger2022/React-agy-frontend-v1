import React, { memo } from 'react';
import { Eye, FileText, Pencil, Trash2 } from 'lucide-react';
import type { InvoiceDto } from '../../../types';
import { TableCell, TableRow } from '../../common/table/Table';
import { InvoiceStatusBadge } from '../InvoiceStatusBadge';
import { formatCurrency, formatInvoiceDate } from '../invoiceFormatters';

interface InvoiceTableRowProps {
  invoice: InvoiceDto;
  isAdmin: boolean;
  onView: (invoice: InvoiceDto) => void;
  onEdit: (invoice: InvoiceDto) => void;
  onDelete: (invoice: InvoiceDto) => void;
}

export const InvoiceTableRow: React.FC<InvoiceTableRowProps> = memo(
  ({ invoice, isAdmin, onView, onEdit, onDelete }) => {
    const itemsCount = invoice.items?.length ?? 0;

    return (
      <TableRow>
        <TableCell className="whitespace-nowrap">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 flex items-center justify-center shrink-0"
            >
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                {invoice.invoiceNumber}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums">
                ID #{invoice.id}
              </p>
            </div>
          </div>
        </TableCell>

        <TableCell>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
              Cliente #{invoice.customerId}
            </p>
          </div>
        </TableCell>

        <TableCell className="max-w-xs">
          <div className="space-y-0.5 min-w-0">
            {invoice.description ? (
              <p
                title={invoice.description}
                className="text-xs text-slate-600 dark:text-slate-300 truncate"
              >
                {invoice.description}
              </p>
            ) : (
              <span className="text-xs text-slate-400 dark:text-slate-500 italic">
                Sin descripción
              </span>
            )}
            <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
              {itemsCount} {itemsCount === 1 ? 'ítem' : 'ítems'}
            </p>
          </div>
        </TableCell>

        <TableCell className="whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          {formatInvoiceDate(invoice.issuedAt)}
        </TableCell>

        <TableCell className="whitespace-nowrap">
          <InvoiceStatusBadge status={invoice.status} />
        </TableCell>

        <TableCell align="right" className="whitespace-nowrap">
          <span className="font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(invoice.total)}
          </span>
        </TableCell>

        <TableCell align="right" className="whitespace-nowrap">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => onView(invoice)}
              title={`Ver detalle de ${invoice.invoiceNumber}`}
              aria-label={`Ver detalle de ${invoice.invoiceNumber}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300 border border-slate-200/80 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer active:scale-95"
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Ver</span>
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(invoice)}
                  title={`Editar factura ${invoice.invoiceNumber}`}
                  aria-label={`Editar factura ${invoice.invoiceNumber}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xs shadow-indigo-500/20 transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer active:scale-95"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(invoice)}
                  title={`Eliminar factura ${invoice.invoiceNumber}`}
                  aria-label={`Eliminar factura ${invoice.invoiceNumber}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 shadow-xs shadow-rose-500/20 transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Eliminar</span>
                </button>
              </>
            )}
          </div>
        </TableCell>
      </TableRow>
    );
  }
);
