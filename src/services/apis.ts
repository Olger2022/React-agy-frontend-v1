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

function resolveApiUrls(rawUrl: string | undefined): {
  backendBaseUrl: string;
  apiBaseUrl: string;
  actuatorBaseUrl: string;
} {
  const trimmed = (rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error(
      'Falta la variable de entorno obligatoria VITE_API_BASE_URL. Configúrala en el archivo .env (por ejemplo: VITE_API_BASE_URL=http://localhost:8080/api o http://localhost:8080).'
    );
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

  const backendBasePath = parsedUrl.pathname.replace(/\/api$/i, '').replace(/\/+$/, '');
  const backendBaseUrl = `${parsedUrl.origin}${backendBasePath}`;
  const apiBaseUrl = `${backendBaseUrl}/api`;
  const actuatorBaseUrl = `${backendBaseUrl}/actuator`;

  return {
    backendBaseUrl,
    apiBaseUrl,
    actuatorBaseUrl,
  };
}

const { backendBaseUrl, apiBaseUrl, actuatorBaseUrl } = resolveApiUrls(
  import.meta.env.VITE_API_BASE_URL
);

export const BACKEND_BASE_URL = backendBaseUrl;
export const API_BASE_URL = apiBaseUrl;
export const ACTUATOR_BASE_URL = actuatorBaseUrl;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const actuatorClient = axios.create({
  baseURL: ACTUATOR_BASE_URL,
  timeout: 5000,
});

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
      return 'No tienes permisos suficientes para realizar esta acción.';
    }
    if (axiosErr.code === 'ECONNABORTED') {
      return 'La solicitud tardó demasiado en responder. Inténtalo nuevamente.';
    }
    if (axiosErr.message === 'Network Error') {
      return 'No se pudo conectar con el servidor. Verifica que el servicio esté activo e inténtalo nuevamente.';
    }
    return axiosErr.message || 'Error en la petición al servidor';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado';
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return res.data;
  },

  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/register', payload);
    return res.data;
  },

  logout: async (): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message: string }>('/auth/logout');
    return res.data;
  },

  getMe: async (): Promise<UserDto> => {
    const res = await apiClient.get<UserDto>('/auth/me');
    return res.data;
  },

  checkHealth: async (options?: { signal?: AbortSignal }): Promise<BackendHealth> => {
    try {
      const res = await actuatorClient.get<BackendHealth>('/health', {
        signal: options?.signal,
      });
      return res.data;
    } catch (err) {
      if (options?.signal?.aborted) {
        throw err;
      }
      return { status: 'DOWN' };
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
