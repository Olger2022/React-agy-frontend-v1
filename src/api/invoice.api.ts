import { apiClient } from './client';
import type { InvoiceDto, InvoicePageRequestParams, PageResponse } from '../types';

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
