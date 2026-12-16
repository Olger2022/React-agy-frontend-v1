import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { extractErrorMessage } from '../../../services/apis';
import { INVOICE_STATUS_VALUES, invoiceSchema } from '../../../schemas/invoice.schema';
import type { CustomerDto, InvoiceDto, InvoiceStatus } from '../../../types';
import { AlertBanner } from '../../common/AlertBanner';
import { FormActions } from '../../common/form/FormActions';
import { FormField } from '../../common/FormField';
import { TextAreaField } from '../../common/TextAreaField';
import { Button } from '../../common/ui/Button';
import { formatCurrency, INVOICE_STATUS_LABELS } from '../invoiceFormatters';

interface EditableInvoiceItem {
  key: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

interface InvoiceFormProps {
  customers: CustomerDto[];
  defaultCustomerId?: number | null;
  initialData?: InvoiceDto | null;
  onSave: (invoice: InvoiceDto) => Promise<void>;
  onCancel: () => void;
}

function createEmptyItem(index: number): EditableInvoiceItem {
  return {
    key: `item-${Date.now()}-${index}`,
    description: '',
    quantity: '1',
    unitPrice: '0.00',
  };
}

function buildInitialItems(initialData?: InvoiceDto | null): EditableInvoiceItem[] {
  if (initialData?.items && initialData.items.length > 0) {
    return initialData.items.map((item, idx) => ({
      key: `existing-${item.id ?? idx}`,
      description: item.description,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
    }));
  }
  return [createEmptyItem(0)];
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  customers,
  defaultCustomerId,
  initialData,
  onSave,
  onCancel,
}) => {
  const isEditing = !!initialData?.id;

  const [customerId, setCustomerId] = useState<string>(
    initialData?.customerId != null
      ? String(initialData.customerId)
      : defaultCustomerId != null
        ? String(defaultCustomerId)
        : ''
  );
  const [invoiceNumber, setInvoiceNumber] = useState(initialData?.invoiceNumber ?? '');
  const [status, setStatus] = useState<InvoiceStatus>(initialData?.status ?? 'PENDING');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [items, setItems] = useState<EditableInvoiceItem[]>(() => buildInitialItems(initialData));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const customerRef = useRef<HTMLSelectElement>(null);
  const invoiceNumberRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const hasSelectedCustomerInList =
    !customerId || customers.some((c) => String(c.id ?? '') === customerId);

  const focusFirstError = (nextErrors: Record<string, string>) => {
    if (nextErrors.customerId) {
      customerRef.current?.focus();
    } else if (nextErrors.invoiceNumber) {
      invoiceNumberRef.current?.focus();
    } else if (nextErrors.description) {
      descriptionRef.current?.focus();
    } else {
      for (let i = 0; i < items.length; i++) {
        const key = items[i].key;
        if (nextErrors[`items.${i}.description`]) {
          document.getElementById(`item-desc-${key}`)?.focus();
          return;
        }
        if (nextErrors[`items.${i}.quantity`]) {
          document.getElementById(`item-qty-${key}`)?.focus();
          return;
        }
        if (nextErrors[`items.${i}.unitPrice`]) {
          document.getElementById(`item-price-${key}`)?.focus();
          return;
        }
      }
    }
  };

  const computedTotal = items.reduce((sum, item) => {
    const qty = Number(item.quantity);
    const price = Number(item.unitPrice);
    if (!Number.isFinite(qty) || !Number.isFinite(price) || qty < 0 || price < 0) {
      return sum;
    }
    return sum + qty * price;
  }, 0);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem(prev.length)]);
    clearError('items');
  };

  const handleRemoveItem = (key: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.key !== key) : prev));
    // Clear indexed item errors so shifted rows never inherit stale messages
    setErrors((prev) => {
      const next: Record<string, string> = {};
      for (const [errKey, msg] of Object.entries(prev)) {
        if (errKey !== 'items' && !errKey.startsWith('items.')) {
          next[errKey] = msg;
        }
      }
      return next;
    });
  };

  const handleItemChange = (
    key: string,
    index: number,
    field: 'description' | 'quantity' | 'unitPrice',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, [field]: value } : item))
    );
    clearError(`items.${index}.${field}`);
    clearError('items');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedCandidate = {
      customerId: customerId ? Number(customerId) : NaN,
      invoiceNumber,
      description,
      status,
      items: items.map((item) => ({
        description: item.description,
        quantity: item.quantity.trim() === '' ? NaN : Number(item.quantity),
        unitPrice: item.unitPrice.trim() === '' ? NaN : Number(item.unitPrice),
      })),
    };

    const result = invoiceSchema.safeParse(parsedCandidate);
    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const pathKey = issue.path.length > 0 ? issue.path.map(String).join('.') : '_form';
        if (!nextErrors[pathKey]) {
          nextErrors[pathKey] = issue.message;
        }
      }
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);

    const trimmedDescription = (result.data.description ?? '').trim();
    const payload: InvoiceDto = {
      ...(initialData?.id != null ? { id: initialData.id } : {}),
      customerId: result.data.customerId,
      invoiceNumber: result.data.invoiceNumber,
      description: trimmedDescription || null,
      status: result.data.status,
      ...(initialData?.issuedAt ? { issuedAt: initialData.issuedAt } : {}),
      items: result.data.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };

    try {
      await onSave(payload);
      onCancel();
    } catch (err: unknown) {
      setApiError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="p-6 space-y-5 overflow-y-auto overscroll-contain"
    >
      {apiError && <AlertBanner variant="error">{apiError}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="invoice-customer"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Cliente *
          </label>
          <select
            ref={customerRef}
            id="invoice-customer"
            value={customerId}
            onChange={(e) => {
              setCustomerId(e.target.value);
              clearError('customerId');
            }}
            aria-invalid={Boolean(errors.customerId) || undefined}
            aria-describedby={errors.customerId ? 'invoice-customer-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.customerId
                ? 'border-rose-400 dark:border-rose-500'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <option value="">Selecciona un cliente…</option>
            {!hasSelectedCustomerInList && customerId && (
              <option value={customerId}>
                #{customerId} — {initialData?.customerName || `Cliente #${customerId}`}
              </option>
            )}
            {customers.map((c) => (
              <option key={c.id} value={c.id ?? ''}>
                #{c.id} — {c.name} {c.lastname}
              </option>
            ))}
          </select>
          {errors.customerId && (
            <p
              id="invoice-customer-error"
              role="alert"
              className="text-xs text-rose-600 dark:text-rose-400"
            >
              {errors.customerId}
            </p>
          )}
        </div>

        <FormField
          ref={invoiceNumberRef}
          label="Número de Factura *"
          name="invoice-number"
          required
          placeholder="Ej. INV-2026-0011…"
          value={invoiceNumber}
          onChange={(val) => {
            setInvoiceNumber(val);
            clearError('invoiceNumber');
          }}
          error={errors.invoiceNumber}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="invoice-status"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Estado *
          </label>
          <select
            id="invoice-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as InvoiceStatus);
              clearError('status');
            }}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {INVOICE_STATUS_VALUES.map((st) => (
              <option key={st} value={st}>
                {INVOICE_STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-end">
          <div className="px-4 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-800 dark:text-indigo-200">
              Total calculado
            </span>
            <span className="text-base font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">
              {formatCurrency(computedTotal)}
            </span>
          </div>
        </div>
      </div>

      <TextAreaField
        ref={descriptionRef}
        label="Descripción general (opcional)"
        name="invoice-description"
        maxLength={500}
        placeholder="Resumen o concepto principal de la factura…"
        value={description}
        onChange={(val) => {
          setDescription(val);
          clearError('description');
        }}
        error={errors.description}
        helperText={`${description.length}/500 caracteres`}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Ítems de la Factura *
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              El total se calcula automáticamente a partir de las líneas.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={handleAddItem}
            leftIcon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />}
          >
            Agregar ítem
          </Button>
        </div>

        {errors.items && (
          <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
            {errors.items}
          </p>
        )}

        <div className="space-y-2.5">
          {items.map((item, idx) => {
            const qty = Number(item.quantity);
            const price = Number(item.unitPrice);
            const lineSubtotal =
              Number.isFinite(qty) && Number.isFinite(price) && qty >= 0 && price >= 0
                ? qty * price
                : 0;

            const descError = errors[`items.${idx}.description`];
            const qtyError = errors[`items.${idx}.quantity`];
            const priceError = errors[`items.${idx}.unitPrice`];

            return (
              <div
                key={item.key}
                className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
                  <div className="sm:col-span-6 space-y-1">
                    <label
                      htmlFor={`item-desc-${item.key}`}
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Descripción
                    </label>
                    <input
                      id={`item-desc-${item.key}`}
                      type="text"
                      placeholder="Ej. Consultoría técnica…"
                      value={item.description}
                      onChange={(e) =>
                        handleItemChange(item.key, idx, 'description', e.target.value)
                      }
                      className={`w-full px-3 py-1.5 text-xs rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        descError
                          ? 'border-rose-400 dark:border-rose-500'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {descError && (
                      <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">
                        {descError}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label
                      htmlFor={`item-qty-${item.key}`}
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Cant.
                    </label>
                    <input
                      id={`item-qty-${item.key}`}
                      type="number"
                      min={1}
                      step={1}
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(item.key, idx, 'quantity', e.target.value)
                      }
                      className={`w-full px-2.5 py-1.5 text-xs rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        qtyError
                          ? 'border-rose-400 dark:border-rose-500'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {qtyError && (
                      <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">
                        {qtyError}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label
                      htmlFor={`item-price-${item.key}`}
                      className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                      Precio Unit.
                    </label>
                    <input
                      id={`item-price-${item.key}`}
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) =>
                        handleItemChange(item.key, idx, 'unitPrice', e.target.value)
                      }
                      className={`w-full px-2.5 py-1.5 text-xs rounded-lg border bg-white dark:bg-slate-900 text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        priceError
                          ? 'border-rose-400 dark:border-rose-500'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    />
                    {priceError && (
                      <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">
                        {priceError}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-1 flex sm:flex-col items-center justify-between sm:justify-end gap-1 pt-1 sm:pt-5">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.key)}
                      disabled={items.length <= 1}
                      aria-label={`Eliminar ítem ${idx + 1}`}
                      title="Eliminar ítem"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    Subtotal línea:{' '}
                    <strong className="text-slate-800 dark:text-slate-200">
                      {formatCurrency(lineSubtotal)}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <FormActions
        onCancel={onCancel}
        submitting={submitting}
        submitLabel={isEditing ? 'Guardar Factura' : 'Crear Factura'}
      />
    </form>
  );
};
