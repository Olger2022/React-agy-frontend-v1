import { z } from 'zod';

const userBaseSchema = z.object({
  id: z.number().nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
    .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Debe ingresar un correo electrónico válido'),
  roles: z
    .array(z.string())
    .min(1, 'Debes asignar al menos un rol al usuario'),
});

export const createUserSchema = userBaseSchema.extend({
  password: z
    .string()
    .trim()
    .min(6, 'La contraseña es obligatoria y debe tener mínimo 6 caracteres')
    .max(100, 'La contraseña no puede superar los 100 caracteres'),
});

export const updateUserSchema = userBaseSchema.extend({
  password: z
    .string()
    .max(100, 'La contraseña no puede superar los 100 caracteres')
    .optional()
    .refine(
      (val) => !val || val.trim().length === 0 || val.trim().length >= 6,
      'Si cambias la contraseña, debe contener al menos 6 caracteres'
    ),
});

export const userStep1Schema = userBaseSchema.pick({
  name: true,
  email: true,
});

export const userStep2Schema = z.object({
  password: z
    .string()
    .trim()
    .min(6, 'La contraseña debe tener mínimo 6 caracteres')
    .max(100, 'La contraseña no puede superar los 100 caracteres'),
});

export const userStep3Schema = userBaseSchema.pick({
  roles: true,
});

export function getUserSchema(isEditing: boolean) {
  return isEditing ? updateUserSchema : createUserSchema;
}

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
