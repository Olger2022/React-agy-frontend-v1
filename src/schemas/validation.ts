import type { z } from 'zod';

export type ValidationResult<T> =
  | { success: true; data: T; errors: Record<string, string> }
  | { success: false; errors: Record<string, string> };

/**
 * Valida un objeto arbitrario contra un esquema Zod y devuelve un mapa plano de errores por campo.
 */
export function validateWithZod<T>(
  schema: z.ZodType<T>,
  data: unknown
): ValidationResult<T> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : '_form';
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return { success: false, errors };
}
