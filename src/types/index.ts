export interface UserDto {
  id?: number | null;
  name: string;
  email: string;
  password?: string;
  roles?: string[];
}

export interface CustomerDto {
  id?: number | null;
  name: string;
  lastname: string;
  email: string;
  phone?: string | null;
  description?: string | null;
}

export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'CANCELLED';

export interface InvoiceItemDto {
  id?: number | null;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number | null;
}

export interface InvoiceDto {
  id?: number | null;
  customerId?: number | null;
  customerName?: string | null;
  invoiceNumber: string;
  description?: string | null;
  total?: number | null;
  status?: InvoiceStatus;
  issuedAt?: string | null;
  items: InvoiceItemDto[];
}

export interface InvoicePageRequestParams extends PageRequestParams {
  customerId?: number;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface PageRequestParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: UserDto;
}

export interface SessionResponse {
  authenticated: boolean;
  user: UserDto | null;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  errors?: Record<string, string>;
}

export interface BackendHealth {
  status: 'UP' | 'DOWN' | 'UNKNOWN';
  detail?: string;
  components?: Record<string, { status: string; details?: unknown }>;
}
