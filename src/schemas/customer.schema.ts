import { z } from 'zod';

export const customerSchema = z.object({
  id: z.number().nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
    .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
  lastname: z
    .string()
    .trim()
    .min(2, 'El apellido debe tener entre 2 y 50 caracteres')
    .max(50, 'El apellido debe tener entre 2 y 50 caracteres'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email({
      pattern: z.regexes.unicodeEmail,
      message: 'Debe ingresar un email válido',
    }),
  phone: z
    .string()
    .trim()
    .max(20, 'El teléfono no puede superar los 20 caracteres')
    .nullable()
    .optional(),
  description: z
    .string()
    .trim()
    .max(255, 'La descripción no puede superar los 255 caracteres')
    .nullable()
    .optional(),
});

export const customerStep1Schema = customerSchema.pick({
  name: true,
  lastname: true,
});

export const customerStep2Schema = customerSchema.pick({
  email: true,
  phone: true,
  description: true,
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
