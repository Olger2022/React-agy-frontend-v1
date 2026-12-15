import { apiClient, actuatorClient } from './client';
import type {
  AuthResponse,
  BackendHealth,
  LoginRequest,
  RegisterRequest,
  UserDto,
} from '../types';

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
