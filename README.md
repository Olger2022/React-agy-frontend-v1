# React-agy-frontend-v1 (`4-react-app` — GestiónPro)

Aplicación frontend SPA empresarial desarrollada con **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Zustand 5** y **Zod 4**, conectada a la API REST en Spring Boot mediante autenticación con cookies `HttpOnly` (`withCredentials: true`), control de acceso por roles (`ROLE_ADMIN`, `ROLE_USER`), paginación y tema claro/oscuro.

> **Backend asociado:** [Spring-agy-backend-v1](https://github.com/Olger2022/Spring-agy-backend-v1) (`3-spring-api` — Spring Boot 4.1 + PostgreSQL en Supabase)

---

## Características Principales

- **Panel Principal (`/`)**: resumen de estado del sistema, verificación en vivo del backend (`/actuator/health`) y accesos directos a los módulos según el rol del usuario.
- **Autenticación y Registro (`/login`)**:
  - Inicio de sesión (`/api/auth/login`), registro público de cuentas (`/api/auth/register` con `ROLE_USER`), cierre de sesión y validación de sesión activa (`/api/auth/me`) mediante cookies `HttpOnly`.
  - Tarjetas de acceso rápido y cuentas de prueba integradas.
- **Gestión de Clientes (`/customers`)**:
  - Tabla paginada (`/api/customers/page`) con buscador en tiempo real, selector de tamaño de página y acceso directo a las facturas de cada cliente.
  - Creación, edición y eliminación para `ROLE_ADMIN` con validación compartida (**Zod** en cliente + **Jakarta Validation** en servidor).
- **Sistema de Facturación (`/invoices`)**:
  - Gestión completa de facturas con múltiples líneas de detalle (`InvoiceItem`), cálculo automático de subtotales y totales, y estados (`DRAFT`, `ISSUED`, `PAID`, `CANCELLED`).
  - Filtrado por cliente (`/invoices?customerId=<id>`), búsqueda por número/cliente, paginación y modal de vista detallada (`InvoiceDetailModal`).
- **Gestión de Usuarios (`/users`, exclusivo `ROLE_ADMIN`)**:
  - Listado, creación (con `ROLE_USER` por defecto), edición de datos/roles (`ROLE_ADMIN`, `ROLE_USER`) y eliminación con diálogo de confirmación.
- **Rendimiento, Accesibilidad y UX**:
  - Carga diferida de rutas con `React.lazy` + `Suspense` y recuperación ante fallos con `ErrorBoundary`.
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
├── api/          # Clientes Axios (apiClient, actuatorClient) y servicios (auth, customer, invoice, user)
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

### 2. Configurar Variables de Entorno y Iniciar el Frontend (`React-agy-frontend-v1`)

Copia `.env.example` a `.env` (o edita `.env`) y define la URL base del backend:

```env
VITE_API_BASE_URL=http://localhost:8080
```

> Si dejas `VITE_API_BASE_URL` vacío, los clientes Axios usarán rutas relativas (`/api` y `/actuator`), ideales cuando se sirve detrás de un proxy inverso o el proxy de desarrollo de Vite.

```bash
npm install
npm run dev
```

Disponible en `http://localhost:5173`. `apiClient` y `actuatorClient` utilizan `VITE_API_BASE_URL` y el proxy de Vite redirige `/api` y `/actuator` hacia ese mismo destino (por defecto `http://localhost:8080`).

### Desplegar en Vercel

En el proyecto de Vercel, configura `VITE_API_BASE_URL` con la URL pública HTTPS del backend Spring Boot, por ejemplo `https://api.example.com`, sin incluir `/api`.

El archivo `vercel.json` incluye la rewrita necesaria para que React Router funcione al recargar rutas como `/customers`, `/invoices` o `/login`.

El backend debe permitir el dominio de Vercel mediante CORS y, si usa cookies `HttpOnly`, la configuración de cookies debe permitir el acceso entre el frontend y la API (por ejemplo, `SameSite=None; Secure` con el dominio apropiado).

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
