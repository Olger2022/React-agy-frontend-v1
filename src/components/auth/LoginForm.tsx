import React, { useImperativeHandle, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';
import { validateWithZod } from '../../schemas/validation';
import { FormField } from '../common/FormField';
import { Button } from '../common/ui/Button';

export interface LoginFormHandle {
  fillCredentials: (values: LoginFormValues) => void;
}

interface LoginFormProps {
  ref?: React.Ref<LoginFormHandle>;
  onSubmit: (values: LoginFormValues) => Promise<void>;
  loading: boolean;
  resetOnSuccess?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  ref,
  onSubmit,
  loading,
  resetOnSuccess = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    fillCredentials: (values: LoginFormValues) => {
      setEmail(values.email);
      setPassword(values.password);
      setFieldErrors({});
    },
  }));

  const clearError = (field: 'email' | 'password') => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWithZod(loginSchema, { email, password });
    if (!validation.success) {
      setFieldErrors(validation.errors);
      if (validation.errors.email) {
        emailRef.current?.focus();
      } else if (validation.errors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    try {
      await onSubmit(validation.data);
      if (resetOnSuccess) {
        setEmail('');
        setPassword('');
      }
    } catch {
      // Error surfaced via AuthStore
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
        autoComplete="current-password"
        required
        placeholder="Ingresa tu contraseña…"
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

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={loading}
        loadingText="Verificando acceso…"
        rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
        className="w-full"
      >
        Iniciar Sesión
      </Button>
    </form>
  );
};
