import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  LogIn,
  ShieldCheck,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { Card } from '../components/common/ui/Card';
import { Button } from '../components/common/ui/Button';
import { useAuthStore } from '../stores/useAuthStore';
import { useCustomerStore } from '../stores/useCustomerStore';
import { useUserStore } from '../stores/useUserStore';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  const totalCustomers = useCustomerStore((state) => state.totalElements);
  const fetchCustomers = useCustomerStore((state) => state.fetchCustomers);

  const users = useUserStore((state) => state.users);
  const fetchUsers = useUserStore((state) => state.fetchUsers);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchCustomers({ page: 0, size: 1 });
    }
    if (isAdmin) {
      void fetchUsers();
    }
  }, [isAuthenticated, isAdmin, fetchCustomers, fetchUsers]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <Card className="p-8 sm:p-12 text-center space-y-6 bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/25">
            <Building2 className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Bienvenido a GestiónPro
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Plataforma empresarial para la administración organizada de clientes, cuentas de acceso y roles de usuario.
            </p>
          </div>

          <div className="pt-2">
            <NavLink to="/login">
              <Button
                type="button"
                variant="primary"
                size="lg"
                leftIcon={<LogIn className="w-4 h-4" />}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="px-7"
              >
                Iniciar Sesión
              </Button>
            </NavLink>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 sm:p-8 text-white shadow-lg shadow-indigo-500/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Sesión Activa</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              ¡Hola, {user?.name}!
            </h1>
            <p className="text-sm text-indigo-100 max-w-xl">
              {isAdmin
                ? 'Tienes acceso completo como Administrador para gestionar clientes, usuarios y permisos del sistema.'
                : 'Has iniciado sesión como Usuario Estándar. Puedes consultar la información de clientes registrados.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <NavLink to="/customers">
              <Button
                type="button"
                variant="secondary"
                size="md"
                leftIcon={<Users className="w-4 h-4 text-indigo-600" />}
                className="bg-white text-indigo-700 hover:bg-indigo-50 border-0 shadow-md"
              >
                Ir a Clientes
              </Button>
            </NavLink>

            {isAdmin && (
              <NavLink to="/users">
                <Button
                  type="button"
                  variant="amber"
                  size="md"
                  leftIcon={<UserCog className="w-4 h-4" />}
                >
                  Gestionar Usuarios
                </Button>
              </NavLink>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-1 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cartera de Clientes
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {totalCustomers}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clientes registrados en el sistema
            </p>
          </div>
        </Card>

        <Card className="p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isAdmin
                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isAdmin ? <ShieldCheck className="w-6 h-6" /> : <UserCheck className="w-6 h-6" />}
          </div>
          <div className="space-y-1 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nivel de Acceso
            </p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              {isAdmin ? 'Administrador' : 'Usuario Estándar'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAdmin ? 'Control total de módulos' : 'Consulta de clientes'}
            </p>
          </div>
        </Card>

        {isAdmin ? (
          <Card className="p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <UserCog className="w-6 h-6" />
            </div>
            <div className="space-y-1 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Usuarios del Sistema
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {users.length}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cuentas con acceso configurado
              </p>
            </div>
          </Card>
        ) : (
          <Card className="p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Cuenta Conectada
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {user?.email}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estado de cuenta verificado
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
