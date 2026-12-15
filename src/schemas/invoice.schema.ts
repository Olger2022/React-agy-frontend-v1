import { z } from 'zod';
import type { InvoiceStatus } from '../types';

export const INVOICE_STATUS_VALUES = ['DRAFT', 'PENDING', 'PAID', 'CANCELLED'] as const satisfies readonly InvoiceStatus[];

export const invoiceItemSchema = z.object({
  id: z.number().nullable().optional(),
  description: z
    .string()
    .trim()
    .min(1, 'La descripción del ítem es obligatoria')
    .max(255, 'La descripción no puede superar los 255 caracteres'),
  quantity: z
    .number({ error: 'La cantidad debe ser un número válido' })
    .int('La cantidad debe ser un número entero')
    .min(1, 'La cantidad debe ser al menos 1'),
  unitPrice: z
    .number({ error: 'El precio unitario debe ser un número válido' })
    .min(0, 'El precio unitario no puede ser negativo'),
});

export const invoiceSchema = z.object({
  customerId: z
    .number({ error: 'Debes seleccionar un cliente' })
    .int()
    .positive('Debes seleccionar un cliente'),
  invoiceNumber: z
    .string()
    .trim()
    .min(1, 'El número de factura es obligatorio')
    .max(50, 'El número de factura no puede superar los 50 caracteres'),
  description: z
    .string()
    .trim()
    .max(500, 'La descripción no puede superar los 500 caracteres')
    .optional()
    .or(z.literal('')),
  status: z.enum(INVOICE_STATUS_VALUES),
  items: z.array(invoiceItemSchema).min(1, 'La factura debe tener al menos un ítem'),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
