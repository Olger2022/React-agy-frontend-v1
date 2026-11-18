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
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: UserDto;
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
  components?: Record<string, { status: string; details?: unknown }>;
}

export type WizardStepId = 'health' | 'auth' | 'customers' | 'users' | 'summary';

export interface WizardStep {
  id: WizardStepId;
  title: string;
  subtitle: string;
  iconName: string;
}
