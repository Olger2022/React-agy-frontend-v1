import React, { useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Mail, User } from 'lucide-react';
import { registerSchema } from '../../schemas/auth.schema';
import { validateWithZod } from '../../schemas/validation';
import type { RegisterRequest } from '../../types';
import { FormField } from '../common/FormField';
import { Button } from '../common/ui/Button';

interface RegisterFormProps {
  onSubmit: (values: RegisterRequest) => Promise<void>;
  onSwitchToLogin: () => void;
  loading: boolean;
}

type RegisterField = 'name' | 'email' | 'password' | 'confirmPassword';

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSubmit,
  onSwitchToLogin,
  loading,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const clearError = (field: RegisterField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWithZod(registerSchema, {
      name,
      email,
      password,
      confirmPassword,
    });

    if (!validation.success) {
      setFieldErrors(validation.errors);
      if (validation.errors.name) {
        nameRef.current?.focus();
      } else if (validation.errors.email) {
        emailRef.current?.focus();
      } else if (validation.errors.password) {
        passwordRef.current?.focus();
      } else if (validation.errors.confirmPassword) {
        confirmPasswordRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    try {
      await onSubmit({
        name: validation.data.name,
        email: validation.data.email,
        password: validation.data.password,
      });
    } catch {
      // Error surfaced via AuthStore
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          ref={nameRef}
          label="Nombre Completo"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Ej. María García…"
          value={name}
          onChange={(value) => {
            setName(value);
            clearError('name');
          }}
          error={fieldErrors.name}
          icon={User}
        />

        <FormField
          ref={emailRef}
          label="Correo Electrónico"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          placeholder="correo@empresa.com…"
          value={email}
          onChange={(value) => {
            setEmail(value);
            clearError('email');
          }}
          error={fieldErrors.email}
          icon={Mail}
        />

        <FormField
          ref={passwordRef}
          label="Contraseña"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          placeholder="Mínimo 6 caracteres…"
          value={password}
          onChange={(value) => {
            setPassword(value);
            clearError('password');
          }}
          error={fieldErrors.password}
          icon={KeyRound}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-pressed={showPassword}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <FormField
          ref={confirmPasswordRef}
          label="Confirmar Contraseña"
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          placeholder="Repite tu contraseña…"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            clearError('confirmPassword');
          }}
          error={fieldErrors.confirmPassword}
          icon={KeyRound}
          rightElement={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? 'Ocultar confirmación de contraseña'
                  : 'Mostrar confirmación de contraseña'
              }
              aria-pressed={showConfirmPassword}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          }
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          loadingText="Creando cuenta…"
          rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
          className="w-full"
        >
          Crear Cuenta
        </Button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        ¿Ya tienes una cuenta?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          disabled={loading}
          className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Inicia sesión
        </button>
      </p>
    </div>
  );
};
