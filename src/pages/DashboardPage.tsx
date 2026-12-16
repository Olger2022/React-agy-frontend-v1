import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  FileText,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import { BackendStatusBadge } from '../components/common/BackendStatusBadge';
import { Badge } from '../components/common/ui/Badge';
import { Card } from '../components/common/ui/Card';
import { buttonVariants } from '../components/common/ui/buttonStyles';
import { useAuthStore } from '../stores/useAuthStore';
import { useCustomerStore } from '../stores/useCustomerStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import { useUserStore } from '../stores/useUserStore';

const NUMBER_FORMAT = new Intl.NumberFormat('es');

const LANDING_FEATURES = [
  {
    title: 'Cartera de Clientes',
    description: 'Búsqueda en tiempo real, paginación eficiente y edición controlada.',
    icon: Users,
    accent:
      'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 ring-indigo-200/70 dark:ring-indigo-800/60',
  },
  {
    title: 'Control por Roles',
    description: 'Permisos diferenciados entre administradores y usuarios estándar.',
    icon: ShieldCheck,
    accent:
      'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 ring-amber-200/70 dark:ring-amber-800/60',
  },
  {
    title: 'Sesión Protegida',
    description: 'Autenticación mediante cookies HttpOnly con verificación continua.',
    icon: Lock,
    accent:
      'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 ring-emerald-200/70 dark:ring-emerald-800/60',
  },
];

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const checkingSession = useAuthStore((state) => state.checkingSession);

  const totalCustomers = useCustomerStore((state) => state.totalElements);
  const fetchTotalCustomers = useCustomerStore((state) => state.fetchTotalCustomers);

  const totalInvoices = useInvoiceStore((state) => state.totalElements);
  const fetchTotalInvoices = useInvoiceStore((state) => state.fetchTotalInvoices);

  const users = useUserStore((state) => state.users);
  const usersLoading = useUserStore((state) => state.loading);
  const fetchUsers = useUserStore((state) => state.fetchUsers);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchTotalCustomers();
      void fetchTotalInvoices();
    }
    if (isAdmin) {
      void fetchUsers();
    }
  }, [isAuthenticated, isAdmin, fetchTotalCustomers, fetchTotalInvoices, fetchUsers]);

  if (checkingSession) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="max-w-5xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8 space-y-8 animate-pulse"
      >
        <div className="min-h-[340px] rounded-3xl bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 min-h-[168px]">
          <div className="min-h-[156px] rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="min-h-[156px] rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
          <div className="min-h-[156px] rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
        <span className="sr-only">Verificando sesión…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-5xl mx-auto py-12 sm:py-16 px-4 sm:px-6 lg:px-8 space-y-8">
        <Card className="relative overflow-hidden min-h-[340px] p-8 sm:p-12 text-center shadow-xl shadow-slate-900/5 dark:shadow-black/30 flex flex-col justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl"
          />

          <div className="relative space-y-6">
            <div
              aria-hidden="true"
              className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/10"
            >
              <Building2 className="w-8 h-8" aria-hidden="true" />
            </div>

            <div className="space-y-3 max-w-xl mx-auto">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge variant="indigo" className="rounded-full px-3 py-1 text-[11px] gap-1.5">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Plataforma de Gestión Empresarial</span>
                </Badge>
                <BackendStatusBadge variant="pill" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight text-balance">
                Bienvenido a <span translate="no">GestiónPro</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Centraliza la administración de tu cartera de clientes, facturación, cuentas de
                acceso y roles de usuario desde una interfaz ágil y segura.
              </p>
            </div>

            <div className="pt-2">
              <NavLink
                to="/login"
                className={buttonVariants({ variant: 'primary', size: 'lg', className: 'px-8' })}
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Iniciar Sesión</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </NavLink>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 min-h-[168px]">
          {LANDING_FEATURES.map(({ title, description, icon: Icon, accent }) => (
            <Card key={title} className="p-6 space-y-3 min-h-[156px]">
              <div
                aria-hidden="true"
                className={`w-10 h-10 rounded-xl flex items-center justify-center ring-1 ring-inset ${accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -bottom-16 w-52 h-52 rounded-full bg-indigo-400/20 blur-2xl"
        />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs ring-1 ring-white/20 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
              <span>Sesión Activa</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
              ¡Hola, {user?.name}!
            </h1>
            <p className="text-sm text-indigo-100/95 max-w-xl leading-relaxed">
              {isAdmin
                ? 'Tienes acceso completo como Administrador para gestionar clientes, facturación, usuarios y permisos del sistema.'
                : 'Has iniciado sesión como Usuario Estándar. Puedes consultar y buscar clientes y sus facturas registradas.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <NavLink
              to="/customers"
              className={buttonVariants({
                variant: 'secondary',
                size: 'md',
                className:
                  'bg-white text-indigo-700 hover:bg-indigo-50 border-0 shadow-md dark:bg-white dark:text-indigo-700 dark:hover:bg-indigo-50',
              })}
            >
              <Users className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <span>Ir a Clientes</span>
            </NavLink>

            <NavLink
              to="/invoices"
              className={buttonVariants({
                variant: 'emerald',
                size: 'md',
              })}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Facturación</span>
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/users"
                className={buttonVariants({ variant: 'amber', size: 'md' })}
              >
                <UserCog className="w-4 h-4" aria-hidden="true" />
                <span>Gestionar Usuarios</span>
              </NavLink>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <NavLink
          to="/customers"
          className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <Card className="p-6 flex items-start gap-4 h-full group-hover:border-indigo-300 dark:group-hover:border-indigo-700 group-hover:shadow-md transition-[border-color,box-shadow] duration-150">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 ring-1 ring-inset ring-indigo-200/70 dark:ring-indigo-800/60 flex items-center justify-center shrink-0"
            >
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Cartera de Clientes
                </p>
                <ArrowUpRight
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors shrink-0"
                />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {NUMBER_FORMAT.format(totalCustomers)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clientes registrados en el sistema
              </p>
            </div>
          </Card>
        </NavLink>

        <NavLink
          to="/invoices"
          className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <Card className="p-6 flex items-start gap-4 h-full group-hover:border-emerald-300 dark:group-hover:border-emerald-700 group-hover:shadow-md transition-[border-color,box-shadow] duration-150">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 ring-1 ring-inset ring-emerald-200/70 dark:ring-emerald-800/60 flex items-center justify-center shrink-0"
            >
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Facturación
                </p>
                <ArrowUpRight
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors shrink-0"
                />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {NUMBER_FORMAT.format(totalInvoices)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Facturas emitidas a clientes
              </p>
            </div>
          </Card>
        </NavLink>

        <Card className="p-6 flex items-start gap-4">
          <div
            aria-hidden="true"
            className={`w-12 h-12 rounded-2xl ring-1 ring-inset flex items-center justify-center shrink-0 ${
              isAdmin
                ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 ring-amber-200/70 dark:ring-amber-800/60'
                : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 ring-emerald-200/70 dark:ring-emerald-800/60'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            ) : (
              <UserCheck className="w-6 h-6" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1 flex-1 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nivel de Acceso
            </p>
            <p className="text-xl font-extrabold text-slate-900 dark:text-white">
              {isAdmin ? 'Administrador' : 'Usuario Estándar'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAdmin ? 'Control total de módulos' : 'Consulta de clientes y facturas'}
            </p>
          </div>
        </Card>

        {isAdmin ? (
          <NavLink
            to="/users"
            className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <Card className="p-6 flex items-start gap-4 h-full group-hover:border-amber-300 dark:group-hover:border-amber-700 group-hover:shadow-md transition-[border-color,box-shadow] duration-150">
              <div
                aria-hidden="true"
                className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 ring-1 ring-inset ring-amber-200/70 dark:ring-amber-800/60 flex items-center justify-center shrink-0"
              >
                <UserCog className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Usuarios del Sistema
                  </p>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="w-4 h-4 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors shrink-0"
                  />
                </div>
                {usersLoading && users.length === 0 ? (
                  <div className="h-8 w-14 rounded-lg bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                ) : (
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {NUMBER_FORMAT.format(users.length)}
                  </p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cuentas con acceso configurado
                </p>
              </div>
            </Card>
          </NavLink>
        ) : (
          <Card className="p-6 flex items-start gap-4">
            <div
              aria-hidden="true"
              className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 ring-1 ring-inset ring-emerald-200/70 dark:ring-emerald-800/60 flex items-center justify-center shrink-0"
            >
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Cuenta Conectada
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate" title={user?.email}>
                {user?.email}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Estado de cuenta verificado
              </p>
            </div>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Accesos Rápidos</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Navega directamente a los módulos habilitados para tu cuenta.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <NavLink
              to="/customers"
              className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0"
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Directorio de Clientes
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {isAdmin ? 'Crear, editar y buscar' : 'Consulta y filtrado'}
                  </p>
                </div>
              </div>
              <ArrowRight
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors shrink-0"
              />
            </NavLink>

            <NavLink
              to="/invoices"
              className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"
                >
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Facturación
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {isAdmin ? 'Emitir y administrar facturas' : 'Ver facturas de clientes'}
                  </p>
                </div>
              </div>
              <ArrowRight
                aria-hidden="true"
                className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors shrink-0"
              />
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/users"
                className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-amber-50/40 dark:hover:bg-amber-950/30 transition-[border-color,background-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    aria-hidden="true"
                    className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0"
                  >
                    <UserCog className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      Cuentas y Roles
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      Administrar accesos
                    </p>
                  </div>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors shrink-0"
                />
              </NavLink>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Tu Sesión</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Credenciales verificadas por cookie segura
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0"
            >
              <KeyRound className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-2.5 text-xs border-t border-slate-100 dark:border-slate-800 pt-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Correo</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                {user?.email}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 dark:text-slate-400">Permisos</span>
              <Badge variant={isAdmin ? 'amber' : 'indigo'} className="rounded-full">
                {isAdmin ? 'Lectura y Escritura' : 'Solo Lectura'}
              </Badge>
            </div>
            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <BackendStatusBadge variant="row" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
