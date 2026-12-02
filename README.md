# 4-react-app (Spring Boot + React 19 Client)

Cliente frontend desarrollado con **React 19**, **Vite 8**, **TypeScript**, **Tailwind CSS v4**, **Zustand 5** y **Zod 4**, conectado a la API REST de Spring Boot (`3-spring-api`) mediante autenticación con cookies `HttpOnly` y validación compartida en cliente y servidor.

---

## 🌟 Características Principales

* 🧙 **Asistente Wizard Paso a Paso**:
  * **Paso 1 — Diagnóstico de Conexión**: verificación en vivo del backend (`/actuator/health`), tiempo de respuesta y estado de la base de datos H2.
  * **Paso 2 — Autenticación & RBAC**: acceso rápido con perfiles de prueba (`ROLE_ADMIN` / `ROLE_USER`), login con validación **Zod** y verificación de sesión (`/api/auth/me`).
  * **Paso 3 — Módulo de Clientes**: consulta paginada y búsqueda en tiempo real (`GET /api/customers/page`), edición modal y sub-asistente paso a paso para registro de clientes (`name`, `lastname`, `email`, `phone`, `description`).
  * **Paso 4 — Módulo de Usuarios (`ROLE_ADMIN`)**: registro de nuevos usuarios en 3 pasos con rol estándar **`ROLE_USER` por defecto** (sin selector de roles al registrar) y edición de datos y roles para usuarios existentes.
  * **Paso 5 — Resumen & Navegación**: resumen de sesión, nivel de acceso y accesos directos a las vistas completas.
* 👥 **Gestión de Clientes (`/customers`)**:
  * Tabla paginada con buscador, selector de tamaño de página y columnas para contacto y **descripción** (hasta 255 caracteres).
  * Validación con **Zod** en frontend (`customerSchema`) y **Jakarta Bean Validation** en backend.
* 🛡️ **Gestión de Usuarios (`/users`)**:
  * Registro con rol `ROLE_USER` por defecto (`createUserSchema`) y modificación de roles (`ROLE_USER` / `ROLE_ADMIN`) en edición (`updateUserSchema`).
* 📑 **Catálogo de Endpoints (`/endpoints`)**: referencia visual de rutas REST, acceso requerido y códigos HTTP.
* 🌗 **Tema Claro / Oscuro & Notificaciones**: cambio de tema persistido en `localStorage` y toasts globales con barra de progreso.

---

## 🧱 Arquitectura del Frontend (`src/`)

* **Estado global con Zustand (`src/stores/`)**:
  * `useAuthStore.ts`: sesión actual, login, logout y permisos (`isAuthenticated`, `isAdmin`, `isUser`).
  * `useCustomerStore.ts`: paginación, búsqueda y CRUD de clientes.
  * `useUserStore.ts`: listado y CRUD de usuarios.
  * `useThemeStore.ts`: tema claro/oscuro persistente.
  * `useToastStore.ts`: cola y temporizador de notificaciones toast.
* **Validación con Zod (`src/schemas/`)**:
  * `validation.ts` (`validateWithZod`), `auth.schema.ts`, `customer.schema.ts` y `user.schema.ts`.
* **Componentes modulares (`src/components/`)**:
  * `common/ui/`: `Button`, `Badge`, `Card`, `TextInput`, `TextArea`, `JsonPreview`.
  * `common/form/`: `FormActions`, `SubWizardFooter`, junto a `FormField` y `TextAreaField`.
  * `common/table/`: `DataTableShell`, `Table` (`TableHead`, `TableHeaderRow`, `TableHeaderCell`, `TableBody`, `TableRow`, `TableCell`), `TableToolbar`, `ContactCell`, `TableStateRow`, `TableActionButtons`.
  * `common/pagination/`: `Pagination`, `PaginationButton`, `PageSizeSelector`.
  * `customers/`, `users/`, `auth/`, `layout/`, `wizard/`, `endpoints/`: tablas, filas, formularios, modales y pasos desacoplados.

---

## 🚀 Puesta en Marcha

### 1. Iniciar el Backend Spring Boot (`3-spring-api`)

```bash
cd ../3-spring-api
./mvnw spring-boot:run
```

Disponible en `http://localhost:8080`.

### 2. Iniciar el Frontend React (`4-react-app`)

```bash
npm install
npm run dev
```

Disponible en `http://localhost:5173` (con proxy en Vite para `/api` y `/actuator` hacia `http://localhost:8080`).

---

## 🔑 Credenciales de Prueba

| Perfil | Email | Contraseña | Roles | Permisos |
|---|---|---|---|---|
| **Administrador** | `admin@example.com` | `admin123` | `ROLE_ADMIN`, `ROLE_USER` | CRUD de Clientes y Gestión de Usuarios |
| **Usuario Estándar** | `user@example.com` | `user123` | `ROLE_USER` | Solo lectura de Clientes |

---

## 🛠️ Scripts Disponibles

* `npm run dev`: inicia el servidor de desarrollo Vite con HMR.
* `npm run lint`: ejecuta `oxlint` sobre los archivos del proyecto.
* `npm run build`: ejecuta `tsc -b` y genera el bundle de producción en `dist/`.
* `npm run preview`: previsualiza el build de producción localmente.
