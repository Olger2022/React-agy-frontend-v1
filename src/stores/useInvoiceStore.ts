import axios from 'axios';
import { create } from 'zustand';
import { extractErrorMessage } from '../api/client';
import { invoiceApi } from '../api/invoice.api';
import type { InvoiceDto, PageResponse } from '../types';
import { useToastStore } from './useToastStore';

interface InvoiceState {
  totalElements: number;
  pageData: PageResponse<InvoiceDto>;
  page: number;
  pageSize: number;
  sort: string;
  searchTerm: string;
  debouncedSearch: string;
  customerId: number | null;
  loading: boolean;
  error: string | null;
  requestId: number;
  fetchInvoices: () => Promise<void>;
  fetchTotalInvoices: () => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearchTerm: (term: string) => void;
  setDebouncedSearch: (term: string) => void;
  setCustomerId: (customerId: number | null) => void;
  hydrateFilters: (filters: {
    page?: number;
    pageSize?: number;
    search?: string;
    customerId?: number | null;
  }) => void;
  createInvoice: (data: Omit<InvoiceDto, 'id'>) => Promise<InvoiceDto>;
  updateInvoice: (id: number, data: InvoiceDto) => Promise<InvoiceDto>;
  deleteInvoice: (invoice: InvoiceDto) => Promise<'page-decremented' | 'refetched' | void>;
  syncCustomerName: (customerId: number, fullName: string) => void;
  syncCustomerDeleted: (customerId: number) => void;
  reset: () => void;
}

const createEmptyPage = (size: number): PageResponse<InvoiceDto> => ({
  content: [],
  totalElements: 0,
  totalPages: 0,
  size,
  number: 0,
  first: true,
  last: true,
  numberOfElements: 0,
  empty: true,
});

let invoicesAbortController: AbortController | null = null;
let totalInvoicesAbortController: AbortController | null = null;

export const useInvoiceStore = create<InvoiceState>((set, get) => ({
  pageData: createEmptyPage(10),
  totalElements: 0,
  page: 0,
  pageSize: 10,
  sort: 'issuedAt,desc',
  searchTerm: '',
  debouncedSearch: '',
  customerId: null,
  loading: false,
  error: null,
  requestId: 0,

  fetchInvoices: async () => {
    invoicesAbortController?.abort();
    const controller = new AbortController();
    invoicesAbortController = controller;

    const { page, pageSize, sort, debouncedSearch, customerId } = get();
    const currentRequestId = get().requestId + 1;
    set({ requestId: currentRequestId, loading: true, error: null });

    try {
      const data = await invoiceApi.getPage(
        {
          page,
          size: pageSize,
          sort,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
          ...(customerId ? { customerId } : {}),
        },
        { signal: controller.signal }
      );
      if (get().requestId !== currentRequestId) return;
      set((state) => ({
        pageData: data,
        totalElements: !debouncedSearch && !customerId ? data.totalElements : state.totalElements,
        error: null,
      }));
    } catch (err) {
      if (axios.isCancel(err) || get().requestId !== currentRequestId) return;
      const msg = extractErrorMessage(err);
      set((state) => ({
        pageData: createEmptyPage(state.pageSize),
        error: msg,
      }));
      useToastStore
        .getState()
        .showToast(msg, 'error', 'Error al cargar facturas');
    } finally {
      if (invoicesAbortController === controller) {
        invoicesAbortController = null;
      }
      if (get().requestId === currentRequestId) {
        set({ loading: false });
      }
    }
  },

  fetchTotalInvoices: async () => {
    totalInvoicesAbortController?.abort();
    const controller = new AbortController();
    totalInvoicesAbortController = controller;

    try {
      const data = await invoiceApi.getPage({ page: 0, size: 1 }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      set({ totalElements: data.totalElements });
    } catch {
      // Non-critical summary count
    } finally {
      if (totalInvoicesAbortController === controller) {
        totalInvoicesAbortController = null;
      }
    }
  },

  setPage: (newPage: number) => {
    const clamped = Math.max(0, newPage);
    if (get().page !== clamped) {
      set({ page: clamped });
    }
  },

  setPageSize: (newSize: number) => {
    if (get().pageSize !== newSize || get().page !== 0) {
      set({ pageSize: newSize, page: 0 });
    }
  },

  setSearchTerm: (term: string) => {
    if (get().searchTerm !== term) {
      set({ searchTerm: term });
    }
  },

  setDebouncedSearch: (term: string) => {
    if (get().debouncedSearch !== term || get().page !== 0) {
      set({ debouncedSearch: term, page: 0 });
    }
  },

  setCustomerId: (newCustomerId: number | null) => {
    if (get().customerId !== newCustomerId || get().page !== 0) {
      set({ customerId: newCustomerId, page: 0 });
    }
  },

  hydrateFilters: ({ page, pageSize, search, customerId }) => {
    const state = get();
    const nextPage = page !== undefined ? Math.max(0, page) : state.page;
    const nextSize = pageSize !== undefined ? pageSize : state.pageSize;
    const nextSearch = search !== undefined ? search : state.searchTerm;
    const nextDebounced = search !== undefined ? search.trim() : state.debouncedSearch;
    const nextCustomerId = customerId !== undefined ? customerId : state.customerId;

    if (
      state.page === nextPage &&
      state.pageSize === nextSize &&
      state.searchTerm === nextSearch &&
      state.debouncedSearch === nextDebounced &&
      state.customerId === nextCustomerId
    ) {
      return;
    }

    set({
      page: nextPage,
      pageSize: nextSize,
      searchTerm: nextSearch,
      debouncedSearch: nextDebounced,
      customerId: nextCustomerId,
    });
  },

  createInvoice: async (data: Omit<InvoiceDto, 'id'>) => {
    const created = data.customerId
      ? await invoiceApi.createForCustomer(data.customerId, data)
      : await invoiceApi.create(data);
    await Promise.all([get().fetchInvoices(), get().fetchTotalInvoices()]);
    useToastStore
      .getState()
      .showToast(
        `Factura "${created.invoiceNumber}" creada exitosamente.`,
        'success',
        'Factura Creada',
        5000
      );
    return created;
  },

  updateInvoice: async (id: number, data: InvoiceDto) => {
    const updated = await invoiceApi.update(id, data);
    await get().fetchInvoices();
    useToastStore
      .getState()
      .showToast(
        `Factura "${updated.invoiceNumber}" actualizada exitosamente.`,
        'success',
        'Factura Actualizada',
        5000
      );
    return updated;
  },

  deleteInvoice: async (invoice: InvoiceDto) => {
    if (!invoice.id) return;
    await invoiceApi.delete(invoice.id);
    useToastStore
      .getState()
      .showToast(
        `La factura "${invoice.invoiceNumber}" ha sido eliminada.`,
        'success',
        'Factura Eliminada',
        5000
      );

    const { pageData, page } = get();
    if (pageData.content.length <= 1 && page > 0) {
      set({ page: Math.max(0, page - 1) });
      void get().fetchTotalInvoices();
      return 'page-decremented';
    }
    await Promise.all([get().fetchInvoices(), get().fetchTotalInvoices()]);
    return 'refetched';
  },

  syncCustomerName: (customerId: number, fullName: string) => {
    set((state) => {
      const hasMatch = state.pageData.content.some((inv) => inv.customerId === customerId);
      if (!hasMatch) return state;
      return {
        pageData: {
          ...state.pageData,
          content: state.pageData.content.map((inv) =>
            inv.customerId === customerId ? { ...inv, customerName: fullName } : inv
          ),
        },
      };
    });
  },

  syncCustomerDeleted: (deletedCustomerId: number) => {
    set((state) => ({
      customerId: state.customerId === deletedCustomerId ? null : state.customerId,
      page: state.customerId === deletedCustomerId ? 0 : state.page,
    }));
  },

  reset: () => {
    invoicesAbortController?.abort();
    invoicesAbortController = null;
    totalInvoicesAbortController?.abort();
    totalInvoicesAbortController = null;
    set((state) => ({
      pageData: createEmptyPage(state.pageSize),
      totalElements: 0,
      page: 0,
      searchTerm: '',
      debouncedSearch: '',
      customerId: null,
      loading: false,
      error: null,
      requestId: state.requestId + 1,
    }));
  },
}));
