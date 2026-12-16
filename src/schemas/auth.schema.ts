import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email({
      pattern: z.regexes.unicodeEmail,
      message: 'Ingresa un correo electrónico válido',
    }),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
      .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'El correo electrónico es obligatorio')
      .email({
        pattern: z.regexes.unicodeEmail,
        message: 'Ingresa un correo electrónico válido',
      }),
    password: z
      .string()
      .min(6, 'La contraseña debe tener al menos 6 caracteres')
      .max(100, 'La contraseña no puede superar los 100 caracteres'),
    confirmPassword: z.string().min(1, 'Confirma tu contraseña'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;
