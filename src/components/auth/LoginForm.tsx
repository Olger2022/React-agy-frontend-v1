import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';
import { validateWithZod } from '../../schemas/validation';
import { FormField } from '../common/FormField';
import { Button } from '../common/ui/Button';

interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => Promise<void>;
  loading: boolean;
  resetOnSuccess?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  loading,
  resetOnSuccess = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormField
        label="Correo Electrónico"
        name="login-email"
        type="email"
        placeholder="correo@empresa.com"
        value={email}
        onChange={(value) => {
          setEmail(value);
          clearError('email');
        }}
        error={fieldErrors.email}
        icon={Mail}
      />

      <div>
        <div className="relative">
          <FormField
            label="Contraseña"
            name="login-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Ingresa tu contraseña"
            value={password}
            onChange={(value) => {
              setPassword(value);
              clearError('password');
            }}
            error={fieldErrors.password}
            icon={KeyRound}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-3 top-[30px] p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={loading}
        loadingText="Verificando acceso..."
        rightIcon={<ArrowRight className="w-4 h-4" />}
        className="w-full"
      >
        Iniciar Sesión
      </Button>
    </form>
  );
};
