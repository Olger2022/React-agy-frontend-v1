import React, { useState } from 'react';
import { ArrowRight, KeyRound, Mail } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';
import { validateWithZod } from '../../schemas/validation';
import { FormField } from '../common/FormField';
import { Button } from '../common/ui/Button';

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => Promise<void>;
  loading: boolean;
  layout?: 'vertical' | 'inline';
  resetOnSuccess?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  loading,
  layout = 'vertical',
  resetOnSuccess = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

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

  if (layout === 'inline') {
    return (
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start"
      >
        <FormField
          name="inline-login-email"
          type="email"
          placeholder="correo@ejemplo.com"
          value={email}
          onChange={(value) => {
            setEmail(value);
            clearError('email');
          }}
          error={fieldErrors.email}
        />

        <FormField
          name="inline-login-password"
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(value) => {
            setPassword(value);
            clearError('password');
          }}
          error={fieldErrors.password}
        />

        <Button type="submit" variant="dark" size="md" disabled={loading}>
          {loading ? 'Verificando...' : 'Iniciar Sesión'}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField
        label="Correo Electrónico"
        name="login-email"
        type="email"
        placeholder="admin@example.com"
        value={email}
        onChange={(value) => {
          setEmail(value);
          clearError('email');
        }}
        error={fieldErrors.email}
        icon={Mail}
      />

      <FormField
        label="Contraseña"
        name="login-password"
        type="password"
        placeholder="admin123"
        value={password}
        onChange={(value) => {
          setPassword(value);
          clearError('password');
        }}
        error={fieldErrors.password}
        icon={KeyRound}
      />

      <Button
        type="submit"
        variant="dark"
        size="sm"
        disabled={loading}
        rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
        className="w-full py-2.5"
      >
        {loading ? 'Autenticando...' : 'Iniciar Sesión'}
      </Button>
    </form>
  );
};
