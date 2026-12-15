import { apiClient } from './client';
import type { CustomerDto, PageResponse, PageRequestParams } from '../types';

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
