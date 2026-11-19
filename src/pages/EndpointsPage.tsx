import React from 'react';
import { Server, ShieldCheck, KeyRound, Code2 } from 'lucide-react';

export const EndpointsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-slate-800 text-white dark:text-indigo-400 flex items-center justify-center">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Catálogo de Endpoints REST</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Especificación técnica documentada en <code className="font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">AGENTS.md</code> de <code className="font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">3-spring-api</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Auth Endpoints */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-bold text-slate-900 dark:text-white text-sm">Autenticación y Sesión (/api/auth)</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                POST
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/auth/login</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Autentica credenciales y emite cookie <code className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 font-mono">HttpOnly</code> con JWT (SameSite=Lax).
                </p>
                <div className="mt-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2 rounded border border-slate-200 dark:border-slate-700">
                  Body: {'{ "email": "admin@example.com", "password": "..." }'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">Público</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 401</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                POST
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/auth/logout</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Limpia y expira la cookie JWT en el navegador.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">Público</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                GET
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/auth/me</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Obtiene el perfil del usuario autenticado actual desde el token de la cookie.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-medium">Autenticado</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 401</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customers Endpoints */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-bold text-slate-900 dark:text-white text-sm">Gestión de Clientes (/api/customers)</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                GET
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/customers</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Lista completa de clientes registrados.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-medium">USER, ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 401, 403</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                GET
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/customers/page</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Lista paginada de clientes con soporte para <code>page</code>, <code>size</code>, <code>sort</code> y filtro <code>search</code>.
                </p>
                <div className="mt-2 text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2 rounded border border-slate-200 dark:border-slate-700">
                  Params: ?page=0&size=10&sort=id,asc&search=john
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 font-medium">USER, ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 401, 403</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                POST
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/customers</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Crea un nuevo cliente con validación Jakarta (name, lastname, email, phone).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">201, 400, 403</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                PUT
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/customers/{'{id}'}</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Actualiza un cliente existente por su identificador.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 400, 404</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300">
                DELETE
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/customers/{'{id}'}</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Elimina un cliente por su identificador.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 404</span>
            </div>
          </div>
        </div>
      </div>

      {/* Users Endpoints */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h2 className="font-bold text-slate-900 dark:text-white text-sm">Gestión de Usuarios (/api/users) - Exclusivo ADMIN</h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                GET
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/users</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Lista todos los usuarios y sus roles.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">200, 401, 403</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                POST
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/users</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Registra un nuevo usuario cifrando su contraseña con BCrypt.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">201, 400, 403</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-md font-mono font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300">
                DELETE
              </span>
              <div>
                <code className="text-sm font-semibold text-slate-900 dark:text-white font-mono">/api/users/{'{id}'}</code>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">Elimina un usuario por ID.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-medium">ROLE_ADMIN</span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-mono">204, 403, 404</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
