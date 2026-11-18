# 4-react-app (Spring Boot + React 19 Client)

Frontend moderno desarrollado con **React 19**, **Vite 8**, **TypeScript** y **Tailwind CSS**, diseñado específicamente para interactuar de forma segura y transparente con la API REST de Spring Boot (`3-spring-api`).

---

## 🌟 Características Principales

- 🧙 **Asistente Wizard Paso a Paso**:
  - **Paso 1: Diagnóstico de Conexión**: Comprobación en vivo del estado del backend (`/actuator/health`), tiempo de respuesta y base de datos H2.
  - **Paso 2: Autenticación & Roles**: Pruebas con 1 clic para perfiles predeterminados (`ROLE_ADMIN` y `ROLE_USER`) y visualización de cookies seguras.
  - **Paso 3: Módulo de Clientes**: Consulta y asistente paso a paso de registro de clientes con validación Jakarta (Longitud, formato de correo y unicidad).
  - **Paso 4: Módulo de Usuarios (Solo ADMIN)**: Creación de usuarios con roles y contraseñas cifradas con BCrypt.
  - **Paso 5: Resumen & Métricas**: Vista global de la integración y accesos directos a las consolas de administración completas.
- 👥 **Gestión Completa de Clientes**: Tabla dinámica con búsqueda en tiempo real, modal de alta/edición y eliminación protegida por rol.
- 🛡️ **Gestión de Usuarios y Roles (RBAC)**: Vista administrativa para asignar roles `ROLE_USER` y `ROLE_ADMIN` evitando auto-eliminación accidental.
- 📑 **Catálogo Interactivo de Endpoints**: Resumen visual de todas las rutas REST del backend, DTOs y códigos HTTP.
- 🍪 **Seguridad Robusta con HttpOnly Cookies**:
  - El token JWT se almacena exclusivamente en cookies `HttpOnly` con directiva `SameSite=Lax`.
  - El frontend utiliza Axios configurado con `withCredentials: true`.
  - En desarrollo, el proxy de Vite (`/api` &rarr; `http://localhost:8080`) resuelve las llamadas sin restricciones CORS ni riesgo de robo de tokens (XSS).

---

## 🚀 Puesta en Marcha

### 1. Iniciar el Backend Spring Boot (`3-spring-api`)
En una terminal:
```bash
cd ../3-spring-api
./mvnw spring-boot:run
```
El backend estará disponible en `http://localhost:8080`.

### 2. Iniciar el Frontend React (`4-react-app`)
En otra terminal:
```bash
npm install
npm run dev
```
La aplicación abrirá en `http://localhost:5173`.

---

## 🔑 Credenciales de Prueba Preconfiguradas

| Perfil | Email | Contraseña | Roles | Permisos |
|---|---|---|---|---|
| **Administrador** | `admin@example.com` | `admin123` | `ROLE_ADMIN`, `ROLE_USER` | Acceso total: CRUD Clientes + Gestión Usuarios |
| **Usuario Estándar** | `user@example.com` | `user123` | `ROLE_USER` | Solo lectura de Clientes |

---

## 🛠️ Scripts Disponibles

- `npm run dev`: Inicia el servidor de desarrollo Vite con Hot Module Replacement (HMR).
- `npm run build`: Ejecuta la verificación estricta de tipos de TypeScript y compila los assets para producción.
- `npm run preview`: Previsualiza localmente el empaquetado de producción.
