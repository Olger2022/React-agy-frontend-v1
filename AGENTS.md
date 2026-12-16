# AGENTS.md — Guía de Contexto para `4-react-app` (`React-agy-frontend-v1`)

## 1. Descripción General y Stack Tecnológico

**GestiónPro (`4-react-app`)** es una aplicación frontend SPA conectada a una API REST en **Spring Boot** (`../3-spring-api` en `http://localhost:8080`) mediante cookies `HttpOnly` (`withCredentials: true`), con soporte de roles (`ROLE_ADMIN`, `ROLE_USER`), facturación, paginación y tema claro/oscuro.

- **Repositorio Frontend**: `https://github.com/Olger2022/React-agy-frontend-v1` (Producción Vercel: `https://factura-nine-vert.vercel.app`)
- **Repositorio Backend**: `https://github.com/Olger2022/Spring-agy-backend-v1` (`../3-spring-api` · Producción Render: `https://spring-agy-backend-v1-r66k.onrender.com`)

### Stack Tecnológico (`package.json`)
- **UI y Framework**: **React `^19.3.1`** (`19.3.1` instalada en `package-lock.json`) y `react-dom` `^19.3.1`
- **Lenguaje y Build**: **TypeScript `~7.0.2`** y **Vite `^8.3.6`** (`@vitejs/plugin-react` `^6.1.2`)
- **Estilos e Iconos**: **Tailwind CSS `^4.3.5`** (`@tailwindcss/vite`) y **Lucide React `^1.74.0`**
- **Estado Global**: **Zustand `^5.1.0`**
- **Validación de Esquemas**: **Zod `^4.6.7`** (`4.6.7` instalada en `package-lock.json`)
- **Enrutamiento y HTTP**: **React Router DOM `^7.18.5`** y **Axios `^1.21.1`**
- **Linter**: **oxlint `^1.90.0`**

---

## 2. Comandos del Proyecto

Ejecutar desde la raíz de `4-react-app`:

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias del proyecto |
| `npm run dev` | Inicia el servidor de desarrollo Vite en `http://localhost:5173` |
| `npm run lint` | Ejecuta `oxlint` según `.oxlintrc.json` |
| `npm run build` | Verifica tipos con `tsc -b` y genera el bundle en `dist/` |
| `npm run preview` | Previsualiza localmente el build de producción |

### Variables de Entorno (`.env`) y Proxy de Desarrollo (`vite.config.ts`)
- **`VITE_API_BASE_URL`** (`.env`, plantilla en `.env.example`, tipada en `src/vite-env.d.ts`): **obligatoria**; URL base del backend (admite con o sin `/api`, ej. `http://localhost:8080/api` o `http://localhost:8080`). Si falta o tiene formato inválido, se lanza un error explícito al iniciar.
  - `BACKEND_BASE_URL` normaliza el origen del backend (sin `/api` ni barra final).
  - `apiClient` usa `API_BASE_URL` (`<BACKEND_BASE_URL>/api`).
  - `actuatorClient` usa `ACTUATOR_BASE_URL` (`<BACKEND_BASE_URL>/actuator`).
- Proxy de desarrollo (`vite.config.ts`):
  - `/api` y `/actuator` → origen derivado de `VITE_API_BASE_URL` (obligatoria).
- Despliegue (**Vercel** y **Docker**):
  - `vercel.json`: preset Vite, rewrite SPA excluyendo `/robots.txt`, `/assets/`, `/favicon.svg` e `icons.svg`, y cabeceras de seguridad/caché. Configurar `VITE_API_BASE_URL=https://spring-agy-backend-v1-r66k.onrender.com/api` en Vercel (con `JWT_COOKIE_SECURE=true`, `JWT_COOKIE_SAME_SITE=None` y `CORS_ALLOWED_ORIGINS` en el backend).
  - SEO y rendimiento (Lighthouse): `public/robots.txt`, `<meta name="description">`, `<link rel="icon" href="/favicon.svg">`, carga no bloqueante de fuente `Inter`, `DashboardPage` cargado de forma directa en `/` con alturas mínimas reservadas (CLS) y contraste WCAG AA/AAA en footer y paginación.
  - `Dockerfile` + `nginx.conf` + `.dockerignore`: build multi-etapa Node 22 → Nginx 1.27 Alpine con fallback SPA y `HEALTHCHECK`.

Para probar flujos completos de autenticación y datos reales, el backend Spring Boot debe estar activo en el puerto `8080`.

---

## 3. Estructura del Código (`src/`)

```text
src/
├── App.tsx                  # Enrutador principal con React.lazy + Suspense, ROUTE_TITLES dinámicos, ErrorBoundary, AppLayout y checkSession() inicial
├── main.tsx                 # Punto de entrada React 19
├── index.css                # Tailwind v4 (@variant dark) y animaciones globales
├── services/
│   └── apis.ts              # Capa API centralizada: apiClient, actuatorClient, extractErrorMessage(), authApi, customerApi, invoiceApi, userApi y objeto apis
├── api/                     # Re-exports de compatibilidad hacia src/services/apis.ts
│   ├── client.ts
│   ├── auth.api.ts
│   ├── customer.api.ts
│   ├── invoice.api.ts
│   └── user.api.ts
├── stores/
│   ├── useAuthStore.ts      # Sesión, roles (isAuthenticated, isAdmin, isUser), login/register/logout
│   ├── useCustomerStore.ts  # Estado paginado, búsqueda y CRUD de clientes
│   ├── useInvoiceStore.ts   # Estado paginado, filtro por cliente, búsqueda y CRUD de facturas
│   ├── useUserStore.ts      # Listado y CRUD de usuarios
│   ├── useThemeStore.ts     # Tema light/dark persistido en localStorage
│   └── useToastStore.ts     # Notificación toast global (toast activo, progress y temporizador)
├── schemas/
│   ├── validation.ts        # validateWithZod() -> mapa plano de errores por campo
│   ├── auth.schema.ts       # loginSchema, registerSchema
│   ├── customer.schema.ts   # customerSchema, customerStep1Schema, customerStep2Schema
│   ├── invoice.schema.ts    # invoiceSchema, invoiceItemSchema, INVOICE_STATUS_VALUES
│   └── user.schema.ts       # DEFAULT_USER_ROLES, createUserSchema, updateUserSchema
├── types/
│   └── index.ts             # UserDto, CustomerDto, InvoiceDto, InvoiceItemDto, RegisterRequest, PageResponse<T>, etc.
├── hooks/
│   ├── useDialogAccessibility.ts
│   ├── usePaginatedCustomers.ts
│   └── usePaginatedInvoices.ts
├── components/
│   ├── auth/                # LoginForm, RegisterForm, QuickLoginCards, TestAccountsCard
│   ├── common/              # ModalShell (canónico), BackendStatusBadge, ErrorBoundary, AlertBanner, ConfirmDialog, FormField, TextAreaField, PageHeader, Pagination, SearchInput, TableActionButtons, TableStateRow, ThemeToggle, ToastContainer
│   │   ├── ui/              # Button, buttonStyles, Badge, Card, TextInput, TextArea (y borradores ModalShell, RoleSelect)
│   │   ├── form/            # FieldWrapper, FormActions
│   │   ├── table/           # DataTableShell, Table, TableToolbar, ContactCell
│   │   └── pagination/      # PageSizeSelector, PaginationButton
│   ├── customers/           # form/, modal/, table/ + index.ts
│   ├── invoices/            # form/, modal/ (InvoiceModal, InvoiceDetailModal), table/, InvoiceStatusBadge, invoiceFormatters + index.ts
│   ├── users/               # form/, modal/, roles/, table/, AdminRestrictedState + index.ts
│   ├── layout/              # Navbar, NavbarBrand, NavbarLinks, NavbarUserMenu
│   ├── products/            # ProductModal (borrador no enlazado en App.tsx)
│   ├── providers/           # ProviderModal (borrador no enlazado en App.tsx)
│   └── wizard/              # WizardApp (legado/no enlazado en App.tsx)
└── pages/
    ├── DashboardPage.tsx    # Ruta /
    ├── CustomersPage.tsx    # Ruta /customers
    ├── InvoicingPage.tsx    # Ruta /invoices (soporta ?customerId=<id>)
    ├── UsersPage.tsx        # Ruta /users
    ├── LoginPage.tsx        # Ruta /login
    ├── NotFoundPage.tsx     # Ruta *
    └── ...                  # Páginas placeholder/no montadas en App.tsx (EndpointsPage, ProductsPage, ProviderPage, PurchasePage, TestPage)
```

---

## 4. Convenciones y Reglas Técnicas

### TypeScript y Linting
- **`tsconfig.app.json`** habilita reglas estrictas:
  - `verbatimModuleSyntax: true`: usar siempre `import type { ... }` para importaciones solo de tipos.
  - `erasableSyntaxOnly: true`: evitar sintaxis TypeScript que requiera emisión en runtime (como `enum` o parameter properties).
  - `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`.
- **`oxlint` (`.oxlintrc.json`)**:
  - Plugins activos: `react`, `typescript`, `oxc`.
  - `react/rules-of-hooks` es `error` y `react/only-export-components` es `warn`.

### Arquitectura y Estado
- **Capa API (`src/services/apis.ts`, re-exportada en `src/api/`)**: todas las peticiones pasan por `apiClient` (`baseURL: API_BASE_URL`, `withCredentials: true`) o `actuatorClient` (`baseURL: ACTUATOR_BASE_URL`), derivadas de la variable obligatoria `import.meta.env.VITE_API_BASE_URL`. No guardar tokens JWT manualmente en `localStorage`; la sesión depende de cookies `HttpOnly`.
- **Manejo de errores**: usar `extractErrorMessage(error)` de `src/services/apis.ts` para normalizar mensajes de error de Axios/Spring Boot (incluyendo mapas `errors` de validación en backend).
- **Stores Zustand (`src/stores/`)**: encapsulan estado asíncrono y llamadas a `src/services/apis.ts`. Al cerrar sesión (`useAuthStore.getState().logout()`), se resetean `useCustomerStore`, `useInvoiceStore` y `useUserStore`.
- **Validación (`src/schemas/`)**: validar entradas de formularios con Zod mediante `validateWithZod(schema, data)` antes de enviar mutaciones al backend.
  - Al crear usuarios, el rol por defecto es `DEFAULT_USER_ROLES` (`['ROLE_USER']`).
- **Componentes reutilizables**: para nuevos modales usar `src/components/common/ModalShell.tsx` (usado por `CustomerModal`, `InvoiceModal` y `UserModal`), no el borrador en `src/components/common/ui/ModalShell.tsx`.

### UI, Estilos e Idioma
- **Tailwind CSS v4 (`src/index.css`)**: configurado con `@import "tailwindcss";` y variante oscura por clase (`@variant dark (&:where(.dark, .dark *));`). Mantener soporte para ambos temas (`dark:*`) en componentes nuevos o modificados.
- **Idioma**: la interfaz (`<html lang="es">` en `index.html`), etiquetas, notificaciones toast y mensajes de validación están en **español**.
- **Iconografía**: usar `lucide-react`.

### Repositorio Git
- `4-react-app` mantiene su propio repositorio `.git` independiente del directorio padre (`ejemplos-spring-api`, que lo excluye mediante `.gitignore`), publicado en `https://github.com/Olger2022/React-agy-frontend-v1.git` (rama principal `main`).

---

## 5. Skills Disponibles en el Repositorio

El proyecto incluye skills locales en `.agents/skills/` (registrados en `skills-lock.json`). Cuando una tarea coincida con sus disparadores, lee su `SKILL.md` antes de implementar o revisar:

| Skill | Ubicación | Propósito | Cuándo gatillarlo (Casos de uso) |
|---|---|---|---|
| **`vercel-react-best-practices`** | `.agents/skills/vercel-react-best-practices/SKILL.md` | Guías de optimización de rendimiento de Vercel Engineering (prioridades: eliminación de waterfalls `async-*`, tamaño de bundle `bundle-*`, data fetching en cliente `client-*`, re-renders `rerender-*`, renderizado `rendering-*`, JS `js-*` y patrones avanzados `advanced-*`). | Al crear nuevos componentes o páginas React, implementar o optimizar *data fetching*, revisar problemas de rendimiento o re-renders, refactorizar código React u optimizar el tamaño del bundle y tiempos de carga. |
| **`vercel-composition-patterns`** | `.agents/skills/vercel-composition-patterns/SKILL.md` | Patrones escalables de composición en React (`architecture-*`, `state-*`, `patterns-*`, `react19-*`, incluyendo cambios de APIs de React 19). | Al refactorizar componentes con proliferación de props booleanas, diseñar o extender componentes reutilizables en `src/components/common/`, construir APIs flexibles, usar *compound components*, *render props* o `Context` providers, o revisar arquitectura de componentes. |
| **`web-design-guidelines`** | `.agents/skills/web-design-guidelines/SKILL.md` | Revisión de UI contra las *Web Interface Guidelines* (usando las reglas locales en `.agents/skills/web-design-guidelines/references/command.md` con reporte `archivo:línea`). | Cuando el usuario pida revisar la UI (*review my UI*), verificar accesibilidad (*check accessibility*), auditar diseño (*audit design*), revisar UX (*review UX*) o validar buenas prácticas web (*check my site against best practices*), así como al auditar vistas, tablas, formularios o modales. |

---

## 6. Lista de Verificación tras Realizar Cambios

1. Verificar consistencia de DTOs y endpoints entre `src/types/index.ts`, `src/schemas/` y `src/services/apis.ts` (y sus re-exports en `src/api/`).
2. Ejecutar `npm run lint` y corregir errores de `oxlint`.
3. Ejecutar `npm run build` (`tsc -b && vite build`) y confirmar compilación limpia sin errores de tipos.
4. Para pruebas E2E en navegador real (formularios, validaciones Zod/backend, cookies `HttpOnly`, red y consola), utilizar **Chrome DevTools MCP** conectado a Chrome en modo depuración (`http://127.0.0.1:9222`) con backend (`8080`) y frontend (`5173`) activos.
