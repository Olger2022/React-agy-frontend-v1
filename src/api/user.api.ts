import { apiClient } from './client';
import type { UserDto } from '../types';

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
