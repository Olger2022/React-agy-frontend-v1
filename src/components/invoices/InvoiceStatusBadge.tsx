import React from 'react';
import type { InvoiceStatus } from '../../types';
import { INVOICE_STATUS_LABELS } from './invoiceFormatters';

interface InvoiceStatusBadgeProps {
  status?: InvoiceStatus;
}

const STATUS_STYLES: Record<InvoiceStatus, string> = {
  DRAFT:
    'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  PENDING:
    'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  PAID:
    'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  CANCELLED:
    'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

export const InvoiceStatusBadge: React.FC<InvoiceStatusBadgeProps> = ({ status = 'PENDING' }) => {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_STYLES[status]}`}
    >
      {INVOICE_STATUS_LABELS[status]}
    </span>
  );
};
