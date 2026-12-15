import React from 'react';
import { Calendar, FileText, Pencil, User } from 'lucide-react';
import type { InvoiceDto } from '../../../types';
import { ModalShell } from '../../common/ModalShell';
import { Button } from '../../common/ui/Button';
import { InvoiceStatusBadge } from '../InvoiceStatusBadge';
import { formatCurrency, formatInvoiceDateTime } from '../invoiceFormatters';

interface InvoiceDetailModalProps {
  isOpen: boolean;
  invoice: InvoiceDto | null;
  isAdmin: boolean;
  onClose: () => void;
  onEdit?: (invoice: InvoiceDto) => void;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  isOpen,
  invoice,
  isAdmin,
  onClose,
  onEdit,
}) => {
  if (!invoice) return null;

  const items = invoice.items ?? [];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={`Factura ${invoice.invoiceNumber}`}
      subtitle={`Detalle de factura #${invoice.id} · ${items.length} ${items.length === 1 ? 'ítem' : 'ítems'}`}
      icon={<FileText className="w-4 h-4" aria-hidden="true" />}
      maxWidthClassName="max-w-2xl"
    >
      <div className="p-6 space-y-5 overflow-y-auto overscroll-contain">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <User className="w-3 h-3" aria-hidden="true" />
              <span>Cliente</span>
            </p>
            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              ID #{invoice.customerId}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Calendar className="w-3 h-3" aria-hidden="true" />
              <span>Emisión</span>
            </p>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
              {formatInvoiceDateTime(invoice.issuedAt)}
            </p>
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Estado
            </p>
            <div>
              <InvoiceStatusBadge status={invoice.status} />
            </div>
          </div>
        </div>

        {invoice.description && (
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Descripción</p>
            <p className="text-sm text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800">
              {invoice.description}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Líneas / Ítems de la factura
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3 font-semibold">Descripción</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Cant.</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Precio Unit.</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-slate-400 dark:text-slate-500 italic"
                    >
                      Esta factura no contiene ítems.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const lineTotal = item.lineTotal ?? item.quantity * item.unitPrice;
                    return (
                      <tr key={item.id ?? `${item.description}-${idx}`}>
                        <td className="py-2.5 px-3 font-medium text-slate-800 dark:text-slate-200">
                          {item.description}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-slate-900 dark:text-white tabular-nums">
                          {formatCurrency(lineTotal)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot>
                <tr className="bg-indigo-50/70 dark:bg-indigo-950/40 border-t border-indigo-200/70 dark:border-indigo-900/60">
                  <td
                    colSpan={3}
                    className="py-3 px-3 text-right font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200"
                  >
                    Total Factura
                  </td>
                  <td className="py-3 px-3 text-right text-sm font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
                    {formatCurrency(invoice.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          {isAdmin && onEdit && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onEdit(invoice)}
              leftIcon={<Pencil className="w-3.5 h-3.5" aria-hidden="true" />}
            >
              Editar Factura
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </ModalShell>
  );
};
