import axios from 'axios';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types';

const rawBackendUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
const backendBaseUrl = rawBackendUrl.replace(/\/+$/, '').replace(/\/api$/, '');

export const API_BASE_URL = backendBaseUrl ? `${backendBaseUrl}/api` : '/api';
export const ACTUATOR_BASE_URL = backendBaseUrl ? `${backendBaseUrl}/actuator` : '/actuator';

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
