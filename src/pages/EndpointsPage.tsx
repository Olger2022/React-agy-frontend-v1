import React from 'react';
import { Code2, KeyRound, Server, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { EndpointGroupCard } from '../components/endpoints/EndpointGroupCard';
import type { EndpointItem } from '../components/endpoints/EndpointRow';

const AUTH_ENDPOINTS: EndpointItem[] = [
  {
    method: 'POST',
    path: '/api/auth/login',
    description: (
      <>
        Autentica credenciales y emite cookie{' '}
        <code className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 font-mono">
          HttpOnly
        </code>{' '}
        con JWT (SameSite=Lax).
      </>
    ),
    snippet: 'Body: { "email": "admin@example.com", "password": "..." }',
    access: 'Público',
    accessVariant: 'public',
    statuses: '200, 401',
  },
  {
    method: 'POST',
    path: '/api/auth/logout',
    description: 'Limpia y expira la cookie JWT en el navegador.',
    access: 'Público',
    accessVariant: 'public',
    statuses: '200',
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    description: 'Obtiene el perfil del usuario autenticado actual desde el token de la cookie.',
    access: 'Autenticado',
    accessVariant: 'auth',
    statuses: '200, 401',
  },
];

const CUSTOMER_ENDPOINTS: EndpointItem[] = [
  {
    method: 'GET',
    path: '/api/customers',
    description: 'Lista completa de clientes registrados.',
    access: 'USER, ADMIN',
    accessVariant: 'auth',
    statuses: '200, 401, 403',
  },
  {
    method: 'GET',
    path: '/api/customers/page',
    description: (
      <>
        Lista paginada de clientes con soporte para <code>page</code>, <code>size</code>,{' '}
        <code>sort</code> y filtro <code>search</code>.
      </>
    ),
    snippet: 'Params: ?page=0&size=10&sort=id,asc&search=john',
    access: 'USER, ADMIN',
    accessVariant: 'auth',
    statuses: '200, 401, 403',
  },
  {
    method: 'POST',
    path: '/api/customers',
    description: 'Crea un nuevo cliente con validación Jakarta (name, lastname, email, phone).',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '201, 400, 403',
  },
  {
    method: 'PUT',
    path: '/api/customers/{id}',
    description: 'Actualiza un cliente existente por su identificador.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '200, 400, 404',
  },
  {
    method: 'DELETE',
    path: '/api/customers/{id}',
    description: 'Elimina un cliente por su identificador.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '200, 404',
  },
];

const USER_ENDPOINTS: EndpointItem[] = [
  {
    method: 'GET',
    path: '/api/users',
    description: 'Lista todos los usuarios y sus roles.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '200, 401, 403',
  },
  {
    method: 'POST',
    path: '/api/users',
    description: 'Registra un nuevo usuario con roles asignados y cifra su contraseña con BCrypt.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '201, 400, 403',
  },
  {
    method: 'PUT',
    path: '/api/users/{id}',
    description: 'Actualiza los datos, contraseña opcional y roles de un usuario existente.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '200, 400, 403, 404',
  },
  {
    method: 'DELETE',
    path: '/api/users/{id}',
    description: 'Elimina un usuario por ID.',
    access: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statuses: '204, 403, 404',
  },
];

export const EndpointsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        icon={<Server className="w-5 h-5" />}
        iconWrapperClassName="bg-slate-900 dark:bg-slate-800 text-white dark:text-indigo-400"
        title="Catálogo de Endpoints REST"
        subtitle="Especificación técnica documentada en AGENTS.md de 3-spring-api."
      />

      <EndpointGroupCard
        title="Autenticación y Sesión (/api/auth)"
        icon={<KeyRound className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
        endpoints={AUTH_ENDPOINTS}
      />

      <EndpointGroupCard
        title="Gestión de Clientes (/api/customers)"
        icon={<Code2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
        endpoints={CUSTOMER_ENDPOINTS}
      />

      <EndpointGroupCard
        title="Gestión de Usuarios (/api/users) - Exclusivo ADMIN"
        icon={<ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
        endpoints={USER_ENDPOINTS}
      />
    </div>
  );
};
