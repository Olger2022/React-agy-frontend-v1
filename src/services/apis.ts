import axios from 'axios';
import type { AxiosError } from 'axios';
import type {
  ApiErrorResponse,
  AuthResponse,
  BackendHealth,
  CustomerDto,
  InvoiceDto,
  InvoicePageRequestParams,
  LoginRequest,
  PageRequestParams,
  PageResponse,
  RegisterRequest,
  UserDto,
} from '../types';

const KNOWN_GITHUB_BACKEND_FALLBACK_URL = 'https://spring-agy-backend-v1-r66k.onrender.com';

function resolveApiUrls(rawUrl: string | undefined): {
  backendBaseUrl: string;
  apiBaseUrl: string;
  actuatorBaseUrl: string;
  isInvalidGithubUrl: boolean;
} {
  const trimmed = (rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error(
      'Falta la variable de entorno obligatoria VITE_API_BASE_URL. Configúrala en el archivo .env (por ejemplo: VITE_API_BASE_URL=http://localhost:8080/api o http://localhost:8080).'
    );
  }

  if (trimmed.startsWith('/')) {
    const backendBasePath = trimmed.replace(/\/api$/i, '').replace(/\/+$/, '');
    return {
      backendBaseUrl: backendBasePath,
      apiBaseUrl: `${backendBasePath}/api`,
      actuatorBaseUrl: `${backendBasePath}/actuator`,
      isInvalidGithubUrl: false,
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    throw new Error(
      `La variable de entorno VITE_API_BASE_URL tiene un formato inválido ("${trimmed}"). Debe ser una URL completa (por ejemplo: http://localhost:8080/api o http://localhost:8080).`
    );
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    throw new Error(
      `La variable de entorno VITE_API_BASE_URL debe usar protocolo http o https (valor actual: "${trimmed}").`
    );
  }

  const host = parsedUrl.hostname.toLowerCase();
  if (host === 'github.com' || host === 'www.github.com') {
    if (parsedUrl.pathname.toLowerCase().includes('/spring-agy-backend-v1')) {
      if (typeof console !== 'undefined') {
        console.warn(
          `[GestiónPro] VITE_API_BASE_URL apunta a GitHub ("${trimmed}"). Redirigiendo automáticamente a ${KNOWN_GITHUB_BACKEND_FALLBACK_URL}. Actualiza VITE_API_BASE_URL en Vercel a ${KNOWN_GITHUB_BACKEND_FALLBACK_URL}/api.`
        );
      }
      return {
        backendBaseUrl: KNOWN_GITHUB_BACKEND_FALLBACK_URL,
        apiBaseUrl: `${KNOWN_GITHUB_BACKEND_FALLBACK_URL}/api`,
        actuatorBaseUrl: `${KNOWN_GITHUB_BACKEND_FALLBACK_URL}/actuator`,
        isInvalidGithubUrl: false,
      };
    }

    return {
      backendBaseUrl: `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/api$/i, '').replace(/\/+$/, '')}`,
      apiBaseUrl: `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/api$/i, '').replace(/\/+$/, '')}/api`,
      actuatorBaseUrl: `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/api$/i, '').replace(/\/+$/, '')}/actuator`,
      isInvalidGithubUrl: true,
    };
  }

  const backendBasePath = parsedUrl.pathname.replace(/\/api$/i, '').replace(/\/+$/, '');
  const backendBaseUrl = `${parsedUrl.origin}${backendBasePath}`;
  const apiBaseUrl = `${backendBaseUrl}/api`;
  const actuatorBaseUrl = `${backendBaseUrl}/actuator`;

  return {
    backendBaseUrl,
    apiBaseUrl,
    actuatorBaseUrl,
    isInvalidGithubUrl: false,
  };
}

const { backendBaseUrl, apiBaseUrl, actuatorBaseUrl, isInvalidGithubUrl } = resolveApiUrls(
  import.meta.env.VITE_API_BASE_URL
);

// En desarrollo usamos el proxy same-origin de Vite (/api y /actuator -> VITE_API_BASE_URL)
// para evitar errores CORS (ej. 127.0.0.1 vs localhost u otro puerto) y preservar cookies HttpOnly.
const USE_VITE_DEV_PROXY = import.meta.env.DEV;

export const BACKEND_BASE_URL = backendBaseUrl;
export const API_BASE_URL = apiBaseUrl;
export const ACTUATOR_BASE_URL = actuatorBaseUrl;

const IS_GITHUB_REPO_URL = isInvalidGithubUrl;

const GITHUB_URL_CONFIG_ERROR =
  'Configuración inválida: VITE_API_BASE_URL apunta a un repositorio de GitHub en lugar del servidor desplegado. En Vercel, cámbiala a la URL de tu backend en Render (ej. https://spring-agy-backend-v1-r66k.onrender.com/api) y haz Redeploy.';

export const apiClient = axios.create({
  baseURL: USE_VITE_DEV_PROXY ? '/api' : API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

export const actuatorClient = axios.create({
  baseURL: USE_VITE_DEV_PROXY ? '/actuator' : ACTUATOR_BASE_URL,
  timeout: 60000,
});

if (IS_GITHUB_REPO_URL) {
  apiClient.interceptors.request.use(() => Promise.reject(new Error(GITHUB_URL_CONFIG_ERROR)));
  actuatorClient.interceptors.request.use(() => Promise.reject(new Error(GITHUB_URL_CONFIG_ERROR)));
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? '';
      const isAuthProbe =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/session') ||
        requestUrl.includes('/auth/me') ||
        requestUrl.includes('/auth/logout');
      if (!isAuthProbe) {
        unauthorizedHandler?.();
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    if (axiosErr.response?.data?.message) {
      return axiosErr.response.data.message;
    }
    if (axiosErr.response?.data?.errors) {
      const fieldMessages = Object.entries(axiosErr.response.data.errors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
      if (fieldMessages) {
        return fieldMessages;
      }
    }
    if (axiosErr.response?.data?.error) {
      return `${axiosErr.response.data.error} (${axiosErr.response.status})`;
    }
    if (axiosErr.response?.status === 403 && !axiosErr.response?.data?.message) {
      const rawData: unknown = axiosErr.response?.data;
      if (typeof rawData === 'string' && rawData.toLowerCase().includes('cors')) {
        return 'Solicitud bloqueada por política CORS del backend. Verifica CORS_ALLOWED_ORIGINS y VITE_API_BASE_URL.';
      }
      return 'No tienes permisos suficientes para realizar esta acción.';
    }
    if (axiosErr.code === 'ECONNABORTED') {
      return 'La solicitud tardó demasiado en responder. Inténtalo nuevamente.';
    }
    if (axiosErr.code === 'ERR_NETWORK' || axiosErr.message === 'Network Error') {
      if (IS_GITHUB_REPO_URL) {
        return GITHUB_URL_CONFIG_ERROR;
      }
      return 'No se pudo conectar con el servidor. Verifica que el backend esté activo y accesible.';
    }
    return axiosErr.message || 'Error en la petición al servidor';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado';
}

interface RawUserPayload {
  id?: number | null;
  name?: string | null;
  email?: string | null;
  roles?: string[] | string | null;
}

interface RawAuthPayload extends RawUserPayload {
  message?: string;
  user?: RawUserPayload;
}

interface RawSessionPayload {
  authenticated?: boolean;
  user?: RawUserPayload | null;
}

function normalizeRoles(roles: string[] | string | null | undefined): string[] {
  if (Array.isArray(roles)) {
    return roles.map((r) => String(r).trim()).filter(Boolean);
  }
  if (typeof roles === 'string') {
    return roles
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeUserDto(raw: RawUserPayload): UserDto {
  const email = (raw.email ?? '').trim();
  const fallbackName = email ? email.split('@')[0] : 'Usuario';
  return {
    id: raw.id ?? null,
    name: (raw.name ?? '').trim() || fallbackName,
    email,
    roles: normalizeRoles(raw.roles),
  };
}

function normalizeAuthResponse(raw: RawAuthPayload, defaultMessage: string): AuthResponse {
  const rawUser = raw.user ?? raw;
  return {
    message: raw.message ?? defaultMessage,
    user: normalizeUserDto(rawUser),
  };
}

function isCorsRejection(err: unknown): boolean {
  if (!axios.isAxiosError(err)) return false;
  const rawData: unknown = err.response?.data;
  return (
    err.response?.status === 403 &&
    typeof rawData === 'string' &&
    rawData.toLowerCase().includes('cors')
  );
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<RawAuthPayload>('/auth/login', credentials);
    return normalizeAuthResponse(res.data, 'Inicio de sesión exitoso');
  },

  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<RawAuthPayload>('/auth/register', payload);
    return normalizeAuthResponse(res.data, 'Cuenta creada exitosamente');
  },

  logout: async (): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message?: string } | undefined>('/auth/logout');
    return { message: res.data?.message ?? 'Sesión cerrada correctamente' };
  },

  getSession: async (): Promise<UserDto | null> => {
    try {
      const res = await apiClient.get<RawSessionPayload>('/auth/session');
      if (res.data?.authenticated && res.data.user) {
        return normalizeUserDto(res.data.user);
      }
      return null;
    } catch (err) {
      // Compatibilidad temporal si el backend aún no expone /api/auth/session
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        try {
          return await authApi.getMe();
        } catch {
          return null;
        }
      }
      throw err;
    }
  },

  getMe: async (): Promise<UserDto> => {
    const res = await apiClient.get<RawUserPayload>('/auth/me');
    return normalizeUserDto(res.data);
  },

  checkHealth: async (options?: { signal?: AbortSignal }): Promise<BackendHealth> => {
    if (IS_GITHUB_REPO_URL) {
      return {
        status: 'DOWN',
        detail: GITHUB_URL_CONFIG_ERROR,
      };
    }
    try {
      const res = await actuatorClient.get<BackendHealth>('/health', {
        signal: options?.signal,
      });
      if (res.data && typeof res.data === 'object' && 'status' in res.data) {
        return res.data;
      }
      return {
        status: 'DOWN',
        detail: 'Respuesta inesperada del endpoint /actuator/health.',
      };
    } catch (err) {
      if (axios.isCancel(err) || options?.signal?.aborted) {
        throw err;
      }

      // Si /actuator/health está restringido (403 sin error CORS) o no expuesto (404),
      // comprobamos conectividad real mediante /api/auth/session (200 confirma API en línea sin 401).
      if (
        axios.isAxiosError(err) &&
        !isCorsRejection(err) &&
        (err.response?.status === 403 || err.response?.status === 404)
      ) {
        try {
          await apiClient.get('/auth/session', { signal: options?.signal });
          return { status: 'UP' };
        } catch (fallbackErr) {
          if (axios.isCancel(fallbackErr) || options?.signal?.aborted) {
            throw fallbackErr;
          }
          if (axios.isAxiosError(fallbackErr) && fallbackErr.response?.status === 401) {
            return { status: 'UP' };
          }
          return {
            status: 'DOWN',
            detail: extractErrorMessage(fallbackErr),
          };
        }
      }

      return {
        status: 'DOWN',
        detail: extractErrorMessage(err),
      };
    }
  },
};

export const customerApi = {
  getAll: async (options?: { signal?: AbortSignal }): Promise<CustomerDto[]> => {
    const res = await apiClient.get<CustomerDto[]>('/customers', {
      signal: options?.signal,
    });
    return res.data;
  },

  getPage: async (
    params?: PageRequestParams,
    options?: { signal?: AbortSignal }
  ): Promise<PageResponse<CustomerDto>> => {
    const res = await apiClient.get<PageResponse<CustomerDto>>('/customers/page', {
      signal: options?.signal,
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 10,
        sort: params?.sort ?? 'id,asc',
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    return res.data;
  },

  getById: async (id: number): Promise<CustomerDto> => {
    const res = await apiClient.get<CustomerDto>(`/customers/${id}`);
    return res.data;
  },

  getByEmail: async (email: string): Promise<CustomerDto> => {
    const res = await apiClient.get<CustomerDto>(`/customers/email/${encodeURIComponent(email)}`);
    return res.data;
  },

  create: async (customer: Omit<CustomerDto, 'id'>): Promise<CustomerDto> => {
    const res = await apiClient.post<CustomerDto>('/customers', customer);
    return res.data;
  },

  update: async (id: number, customer: CustomerDto): Promise<CustomerDto> => {
    const res = await apiClient.put<CustomerDto>(`/customers/${id}`, customer);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/customers/${id}`);
  },
};

export const invoiceApi = {
  getAll: async (): Promise<InvoiceDto[]> => {
    const res = await apiClient.get<InvoiceDto[]>('/invoices');
    return res.data;
  },

  getPage: async (
    params?: InvoicePageRequestParams,
    options?: { signal?: AbortSignal }
  ): Promise<PageResponse<InvoiceDto>> => {
    const res = await apiClient.get<PageResponse<InvoiceDto>>('/invoices/page', {
      signal: options?.signal,
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 10,
        sort: params?.sort ?? 'issuedAt,desc',
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.customerId ? { customerId: params.customerId } : {}),
      },
    });
    return res.data;
  },

  getByCustomerId: async (
    customerId: number,
    options?: { signal?: AbortSignal }
  ): Promise<InvoiceDto[]> => {
    const res = await apiClient.get<InvoiceDto[]>(`/customers/${customerId}/invoices`, {
      signal: options?.signal,
    });
    return res.data;
  },

  getById: async (id: number): Promise<InvoiceDto> => {
    const res = await apiClient.get<InvoiceDto>(`/invoices/${id}`);
    return res.data;
  },

  getByInvoiceNumber: async (invoiceNumber: string): Promise<InvoiceDto> => {
    const res = await apiClient.get<InvoiceDto>(
      `/invoices/number/${encodeURIComponent(invoiceNumber)}`
    );
    return res.data;
  },

  create: async (invoice: Omit<InvoiceDto, 'id'>): Promise<InvoiceDto> => {
    const res = await apiClient.post<InvoiceDto>('/invoices', invoice);
    return res.data;
  },

  createForCustomer: async (
    customerId: number,
    invoice: Omit<InvoiceDto, 'id'>
  ): Promise<InvoiceDto> => {
    const res = await apiClient.post<InvoiceDto>(`/customers/${customerId}/invoices`, invoice);
    return res.data;
  },

  update: async (id: number, invoice: InvoiceDto): Promise<InvoiceDto> => {
    const res = await apiClient.put<InvoiceDto>(`/invoices/${id}`, invoice);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/invoices/${id}`);
  },
};

export const userApi = {
  getAll: async (options?: { signal?: AbortSignal }): Promise<UserDto[]> => {
    const res = await apiClient.get<UserDto[]>('/users', {
      signal: options?.signal,
    });
    return res.data;
  },

  getById: async (id: number): Promise<UserDto> => {
    const res = await apiClient.get<UserDto>(`/users/${id}`);
    return res.data;
  },

  create: async (user: UserDto): Promise<UserDto> => {
    const res = await apiClient.post<UserDto>('/users', user);
    return res.data;
  },

  update: async (id: number, user: UserDto): Promise<UserDto> => {
    const res = await apiClient.put<UserDto>(`/users/${id}`, user);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};

export const apis = {
  auth: authApi,
  customers: customerApi,
  invoices: invoiceApi,
  users: userApi,
};

export default apiClient;
