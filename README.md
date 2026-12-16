# React-agy-frontend-v1 (`4-react-app` — GestiónPro)

> **Backend asociado:** [Spring-agy-backend-v1](https://github.com/Olger2022/Spring-agy-backend-v1) (`3-spring-api` — Spring Boot 4.1 + PostgreSQL en Supabase · Producción Render: `https://spring-agy-backend-v1-r66k.onrender.com`)
> **Frontend en producción (Vercel):** `https://factura-nine-vert.vercel.app`

## Descripción y Resumen

Aplicación frontend SPA empresarial (**GestiónPro**) desarrollada con **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Zustand 5** y **Zod 4**. Se conecta a la API REST en Spring Boot mediante autenticación con cookies `HttpOnly` (`withCredentials: true`), ofreciendo control de acceso por roles (`ROLE_ADMIN`, `ROLE_USER`), administración de **Clientes**, **Facturación** con líneas de detalle y **Usuarios**, paginación, tema claro/oscuro y despliegue listo para **Vercel** y **Docker**.

---

## Características Principales

- **Panel Principal (`/`)**: resumen de estado del sistema, indicador en vivo de salud del backend (`BackendStatusBadge` sobre `/actuator/health` con reverificación manual) y accesos directos a los módulos según el rol del usuario.
- **Autenticación y Registro (`/login`)**:
  - Inicio de sesión (`/api/auth/login`), registro público de cuentas (`/api/auth/register` con `ROLE_USER`), cierre de sesión y validación de sesión activa (`/api/auth/me`) mediante cookies `HttpOnly`.
  - Tarjetas de acceso rápido y cuentas de prueba integradas.
- **Gestión de Clientes (`/customers`)**:
  - Tabla paginada (`/api/customers/page`) con buscador en tiempo real, selector de tamaño de página y acceso directo a las facturas de cada cliente.
  - Creación, edición y eliminación para `ROLE_ADMIN` con validación compartida (**Zod** en cliente + **Jakarta Validation** en servidor).
- **Sistema de Facturación (`/invoices`)**:
  - Gestión completa de facturas con múltiples líneas de detalle (`InvoiceItem`), cálculo automático de subtotales y totales, y estados (`DRAFT`, `PENDING`, `PAID`, `CANCELLED`).
  - Filtrado por cliente (`/invoices?customerId=<id>`), búsqueda por número/cliente, paginación y modal de vista detallada (`InvoiceDetailModal`).
- **Gestión de Usuarios (`/users`, exclusivo `ROLE_ADMIN`)**:
  - Listado, creación (con `ROLE_USER` por defecto), edición de datos/roles (`ROLE_ADMIN`, `ROLE_USER`) y eliminación con diálogo de confirmación.
- **Rendimiento, Accesibilidad y UX**:
  - Carga diferida de rutas con `React.lazy` + `Suspense`, títulos de pestaña dinámicos por ruta, cancelación de peticiones con `AbortController` y recuperación ante fallos con `ErrorBoundary`.
  - Accesibilidad en modales (`useDialogAccessibility`), enlace de salto al contenido principal, tema claro/oscuro persistido en `localStorage` y notificaciones toast globales con temporizador.

---

## Stack Tecnológico

- **UI**: React 19, React Router DOM 7, Tailwind CSS v4, Lucide React
- **Lenguaje y Build**: TypeScript 7, Vite 8 (`@vitejs/plugin-react`), oxlint
- **Estado y Validación**: Zustand 5, Zod 4, Axios

---

## Arquitectura del Proyecto (`src/`)

```text
src/
├── services/     # Capa API centralizada (apis.ts: apiClient, actuatorClient, extractErrorMessage, authApi, customerApi, invoiceApi, userApi)
├── api/          # Re-exports de compatibilidad hacia src/services/apis.ts
├── stores/       # Stores Zustand: useAuthStore, useCustomerStore, useInvoiceStore, useUserStore, useThemeStore, useToastStore
├── schemas/      # Validación Zod (auth, customer, invoice, user) + helper validateWithZod()
├── hooks/        # usePaginatedCustomers, usePaginatedInvoices, useDialogAccessibility
├── types/        # Contratos TypeScript alineados con los DTOs del backend
├── components/   # Componentes modulares (auth, common, customers, invoices, users, layout)
└── pages/        # DashboardPage, CustomersPage, InvoicingPage, UsersPage, LoginPage, NotFoundPage
```

---

## Puesta en Marcha

### 1. Iniciar el Backend (`Spring-agy-backend-v1`)

Asegúrate de tener configurado el archivo `.env` en el backend y levanta el servidor en `http://localhost:8080`:

```bash
cd ../3-spring-api
./mvnw spring-boot:run
```

### 2. Configurar Variables de Entorno e Iniciar el Frontend (`React-agy-frontend-v1`)

Copia `.env.example` a `.env` (o edita `.env`) y define la URL base obligatoria del backend (admite con o sin sufijo `/api`):

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

> `VITE_API_BASE_URL` es obligatoria: si no está definida o no tiene un formato de URL válido, la aplicación y Vite lanzarán un error explícito al iniciar. Si se indica solo el origen (por ejemplo `http://localhost:8080`), el cliente normaliza automáticamente `BACKEND_BASE_URL`, `API_BASE_URL` (`/api`) y `ACTUATOR_BASE_URL` (`/actuator`).

```bash
npm install
npm run dev
```

Disponible en `http://localhost:5173`. `apiClient` utiliza `API_BASE_URL` (`<backend>/api`), `actuatorClient` utiliza `ACTUATOR_BASE_URL` (`<backend>/actuator`) y el proxy de Vite apunta al mismo origen del backend.

---

## Credenciales de Prueba

| Perfil | Email | Contraseña | Roles | Permisos |
|---|---|---|---|---|
| **Administrador** | `admin@example.com` | `admin123` | `ROLE_ADMIN`, `ROLE_USER` | CRUD de Clientes, Facturas y Usuarios |
| **Usuario Estándar** | `user@example.com` | `user123` | `ROLE_USER` | Consulta de Clientes y Facturas |

---

## Scripts Disponibles

- `npm run dev`: inicia el servidor de desarrollo Vite con HMR.
- `npm run lint`: ejecuta `oxlint` según `.oxlintrc.json`.
- `npm run build`: verifica tipos con `tsc -b` y genera el bundle de producción en `dist/`.
- `npm run preview`: previsualiza el build de producción localmente.

---

## Despliegue en Vercel y Docker

### Vercel (Recomendado para el Frontend)

El repositorio incluye `vercel.json` preconfigurado para Vite + React Router SPA (rewrite `/(.*) -> /index.html`, cabeceras de seguridad y caché inmutable para `/assets/*`).

1. Importa el repositorio `React-agy-frontend-v1` en Vercel.
2. En **Project Settings → Environment Variables**, agrega:
   ```env
   VITE_API_BASE_URL=https://spring-agy-backend-v1-r66k.onrender.com/api
   ```
3. En el backend Docker/Render (`3-spring-api`, preconfigurado en `render.yaml`), habilita cookies cross-site (`Partitioned`) y CORS para tu dominio de Vercel:
   ```env
   JWT_COOKIE_SECURE=true
   JWT_COOKIE_SAME_SITE=None
   CORS_ALLOWED_ORIGINS=https://factura-nine-vert.vercel.app,https://factura-*.vercel.app,http://localhost:5173
   ```

### Docker

También incluye `Dockerfile` multi-etapa (`node:22-alpine` → `nginx:1.27-alpine`) y `nginx.conf` con fallback SPA y `HEALTHCHECK`:

```bash
docker build --build-arg VITE_API_BASE_URL=http://localhost:8080/api -t react-agy-frontend-v1:latest .
docker run -p 5173:80 react-agy-frontend-v1:latest
```

---

## Verificación E2E

Los flujos críticos de la aplicación han sido verificados de extremo a extremo contra el backend local (`http://localhost:8080`) con **Chrome DevTools MCP**:
- Validaciones cliente (Zod) y servidor (Spring Validation / errores `400` y `401`) en inicio de sesión, registro/creación de usuarios y formulario de clientes.
- Autenticación con cookies `HttpOnly` (`admin@example.com`), creación de usuarios, alta/búsqueda/eliminación de clientes y comprobación de red/consola limpia.
