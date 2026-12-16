import axios from 'axios';
import { create } from 'zustand';
import { customerApi, extractErrorMessage } from '../services/apis';
import type { CustomerDto, PageResponse } from '../types';
import { useInvoiceStore } from './useInvoiceStore';
import { useToastStore } from './useToastStore';

interface CustomerState {
  totalElements: number;
  allCustomers: CustomerDto[];
  allCustomersLoaded: boolean;
  pageData: PageResponse<CustomerDto>;
  page: number;
  pageSize: number;
  sort: string;
  searchTerm: string;
  debouncedSearch: string;
  loading: boolean;
  error: string | null;
  requestId: number;
  fetchCustomers: () => Promise<void>;
  fetchTotalCustomers: () => Promise<void>;
  fetchAllCustomers: (options?: { force?: boolean }) => Promise<void>;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setSearchTerm: (term: string) => void;
  setDebouncedSearch: (term: string) => void;
  hydrateFilters: (filters: { page?: number; pageSize?: number; search?: string }) => void;
  createCustomer: (data: Omit<CustomerDto, 'id'>) => Promise<CustomerDto>;
  updateCustomer: (id: number, data: CustomerDto) => Promise<CustomerDto>;
  deleteCustomer: (customer: CustomerDto) => Promise<'page-decremented' | 'refetched' | void>;
  reset: () => void;
}

const createEmptyPage = (size: number): PageResponse<CustomerDto> => ({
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

let customersAbortController: AbortController | null = null;
let totalCustomersAbortController: AbortController | null = null;
let allCustomersAbortController: AbortController | null = null;

export const useCustomerStore = create<CustomerState>((set, get) => ({
  pageData: createEmptyPage(10),
  totalElements: 0,
  allCustomers: [],
  allCustomersLoaded: false,
  page: 0,
  pageSize: 10,
  sort: 'id,asc',
  searchTerm: '',
  debouncedSearch: '',
  loading: false,
  error: null,
  requestId: 0,

  fetchCustomers: async () => {
    customersAbortController?.abort();
    const controller = new AbortController();
    customersAbortController = controller;

    const { page, pageSize, sort, debouncedSearch } = get();
    const currentRequestId = get().requestId + 1;
    set({ requestId: currentRequestId, loading: true, error: null });

    try {
      const data = await customerApi.getPage(
        {
          page,
          size: pageSize,
          sort,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
        },
        { signal: controller.signal }
      );
      if (get().requestId !== currentRequestId) return;
      set((state) => ({
        pageData: data,
        totalElements: !debouncedSearch ? data.totalElements : state.totalElements,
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
        .showToast(msg, 'error', 'Error al cargar clientes');
    } finally {
      if (customersAbortController === controller) {
        customersAbortController = null;
      }
      if (get().requestId === currentRequestId) {
        set({ loading: false });
      }
    }
  },

  fetchTotalCustomers: async () => {
    totalCustomersAbortController?.abort();
    const controller = new AbortController();
    totalCustomersAbortController = controller;

    try {
      const data = await customerApi.getPage({ page: 0, size: 1 }, { signal: controller.signal });
      if (controller.signal.aborted) return;
      set({ totalElements: data.totalElements });
    } catch {
      // Non-critical summary count; keep previous value if offline or aborted
    } finally {
      if (totalCustomersAbortController === controller) {
        totalCustomersAbortController = null;
      }
    }
  },

  fetchAllCustomers: async (options?: { force?: boolean }) => {
    if (!options?.force && get().allCustomersLoaded) {
      return;
    }

    allCustomersAbortController?.abort();
    const controller = new AbortController();
    allCustomersAbortController = controller;

    try {
      const list = await customerApi.getAll({ signal: controller.signal });
      if (controller.signal.aborted) return;
      set({
        allCustomers: list,
        allCustomersLoaded: true,
        totalElements: list.length,
      });
    } catch {
      // Non-blocking selector list; keep previous list if offline or aborted
    } finally {
      if (allCustomersAbortController === controller) {
        allCustomersAbortController = null;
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

  hydrateFilters: ({ page, pageSize, search }) => {
    const state = get();
    const nextPage = page !== undefined ? Math.max(0, page) : state.page;
    const nextSize = pageSize !== undefined ? pageSize : state.pageSize;
    const nextSearch = search !== undefined ? search : state.searchTerm;
    const nextDebounced = search !== undefined ? search.trim() : state.debouncedSearch;

    if (
      state.page === nextPage &&
      state.pageSize === nextSize &&
      state.searchTerm === nextSearch &&
      state.debouncedSearch === nextDebounced
    ) {
      return;
    }

    set({
      page: nextPage,
      pageSize: nextSize,
      searchTerm: nextSearch,
      debouncedSearch: nextDebounced,
    });
  },

  createCustomer: async (data: Omit<CustomerDto, 'id'>) => {
    const created = await customerApi.create(data);
    if (get().allCustomersLoaded) {
      set((state) => ({ allCustomers: [...state.allCustomers, created] }));
    }
    const { debouncedSearch } = get();
    await Promise.all([
      get().fetchCustomers(),
      ...(debouncedSearch ? [get().fetchTotalCustomers()] : []),
    ]);
    useToastStore
      .getState()
      .showToast(
        `Cliente "${created.name} ${created.lastname}" creado con ID #${created.id}.`,
        'success',
        'Cliente Creado',
        5000
      );
    return created;
  },

  updateCustomer: async (id: number, data: CustomerDto) => {
    const updated = await customerApi.update(id, data);
    if (get().allCustomersLoaded) {
      set((state) => ({
        allCustomers: state.allCustomers.map((c) => (c.id === updated.id ? updated : c)),
      }));
    }
    if (updated.id != null) {
      const fullName = `${updated.name} ${updated.lastname}`.trim();
      useInvoiceStore.getState().syncCustomerName(updated.id, fullName);
    }
    await get().fetchCustomers();
    useToastStore
      .getState()
      .showToast(
        `Cliente "${updated.name} ${updated.lastname}" modificado exitosamente.`,
        'success',
        'Cliente Modificado',
        5000
      );
    return updated;
  },

  deleteCustomer: async (customer: CustomerDto) => {
    if (!customer.id) return;
    await customerApi.delete(customer.id);
    if (get().allCustomersLoaded) {
      set((state) => ({
        allCustomers: state.allCustomers.filter((c) => c.id !== customer.id),
      }));
    }
    useInvoiceStore.getState().syncCustomerDeleted(customer.id);
    useToastStore
      .getState()
      .showToast(
        `El cliente "${customer.name} ${customer.lastname}" ha sido eliminado.`,
        'success',
        'Cliente Eliminado',
        5000
      );

    const { pageData, page, debouncedSearch } = get();
    if (pageData.content.length <= 1 && page > 0) {
      set({ page: Math.max(0, page - 1) });
      void get().fetchTotalCustomers();
      return 'page-decremented';
    }
    await Promise.all([
      get().fetchCustomers(),
      ...(debouncedSearch ? [get().fetchTotalCustomers()] : []),
    ]);
    return 'refetched';
  },

  reset: () => {
    customersAbortController?.abort();
    customersAbortController = null;
    totalCustomersAbortController?.abort();
    totalCustomersAbortController = null;
    allCustomersAbortController?.abort();
    allCustomersAbortController = null;
    set((state) => ({
      pageData: createEmptyPage(state.pageSize),
      totalElements: 0,
      allCustomers: [],
      allCustomersLoaded: false,
      page: 0,
      searchTerm: '',
      debouncedSearch: '',
      loading: false,
      error: null,
      requestId: state.requestId + 1,
    }));
  },
}));
