import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCustomerStore } from '../stores/useCustomerStore';
import type { CustomerDto } from '../types';

const ALLOWED_PAGE_SIZES = new Set([5, 10, 20, 50]);
const DEFAULT_PAGE_SIZE = 10;

interface UsePaginatedCustomersOptions {
  isAuthenticated: boolean;
  initialPageSize?: number;
  syncUrl?: boolean;
}

function buildCustomerSearchParams(page: number, pageSize: number, query: string): URLSearchParams {
  const next = new URLSearchParams();
  if (page > 0) next.set('page', String(page + 1));
  if (pageSize !== DEFAULT_PAGE_SIZE) next.set('size', String(pageSize));
  if (query) next.set('q', query);
  return next;
}

export function usePaginatedCustomers({
  isAuthenticated,
  initialPageSize = DEFAULT_PAGE_SIZE,
  syncUrl = true,
}: UsePaginatedCustomersOptions) {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageData = useCustomerStore((state) => state.pageData);
  const storePage = useCustomerStore((state) => state.page);
  const storePageSize = useCustomerStore((state) => state.pageSize);
  const sort = useCustomerStore((state) => state.sort);
  const storeSearchTerm = useCustomerStore((state) => state.searchTerm);
  const storeDebouncedSearch = useCustomerStore((state) => state.debouncedSearch);
  const loading = useCustomerStore((state) => state.loading);
  const error = useCustomerStore((state) => state.error);

  const fetchCustomers = useCustomerStore((state) => state.fetchCustomers);
  const fetchTotalCustomers = useCustomerStore((state) => state.fetchTotalCustomers);
  const setStorePage = useCustomerStore((state) => state.setPage);
  const setStorePageSize = useCustomerStore((state) => state.setPageSize);
  const setStoreSearchTerm = useCustomerStore((state) => state.setSearchTerm);
  const setStoreDebouncedSearch = useCustomerStore((state) => state.setDebouncedSearch);
  const hydrateFilters = useCustomerStore((state) => state.hydrateFilters);
  const createCustomer = useCustomerStore((state) => state.createCustomer);
  const updateCustomer = useCustomerStore((state) => state.updateCustomer);
  const storeDeleteCustomer = useCustomerStore((state) => state.deleteCustomer);

  const rawPage = Number(searchParams.get('page'));
  const rawSize = Number(searchParams.get('size'));
  const urlPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage - 1 : 0;
  const urlPageSize = ALLOWED_PAGE_SIZES.has(rawSize) ? rawSize : initialPageSize;
  const urlQuery = (searchParams.get('q') ?? '').trim();

  // Keep controlled search input in sync with URL when navigating via browser history
  const [urlSearchInput, setUrlSearchInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (syncUrl && prevUrlQuery !== urlQuery) {
    setPrevUrlQuery(urlQuery);
    setUrlSearchInput(urlQuery);
  }

  const activePage = syncUrl ? urlPage : storePage;
  const activePageSize = syncUrl ? urlPageSize : storePageSize;
  const activeSearchTerm = syncUrl ? urlSearchInput : storeSearchTerm;
  const activeDebouncedSearch = syncUrl ? urlQuery : storeDebouncedSearch;

  // Debounce search input -> URL (or store when syncUrl is disabled)
  useEffect(() => {
    const trimmed = activeSearchTerm.trim();
    if (trimmed === activeDebouncedSearch) return;

    const timer = window.setTimeout(() => {
      if (syncUrl) {
        const next = buildCustomerSearchParams(0, activePageSize, trimmed);
        setSearchParams(next, { replace: true });
      } else {
        setStoreDebouncedSearch(trimmed);
      }
    }, trimmed ? 300 : 0);

    return () => window.clearTimeout(timer);
  }, [
    activeSearchTerm,
    activeDebouncedSearch,
    activePageSize,
    syncUrl,
    setSearchParams,
    setStoreDebouncedSearch,
  ]);

  // Synchronize store filters and fetch whenever active query state changes
  useEffect(() => {
    if (!isAuthenticated) return;
    if (syncUrl) {
      hydrateFilters({
        page: activePage,
        pageSize: activePageSize,
        search: activeDebouncedSearch,
      });
    }
    void fetchCustomers();
  }, [
    isAuthenticated,
    syncUrl,
    activePage,
    activePageSize,
    activeDebouncedSearch,
    sort,
    hydrateFilters,
    fetchCustomers,
  ]);

  const handlePageChange = useCallback(
    (nextPage: number, options?: { replace?: boolean }) => {
      const clamped = Math.max(0, nextPage);
      if (syncUrl) {
        const next = buildCustomerSearchParams(clamped, activePageSize, activeDebouncedSearch);
        setSearchParams(next, { replace: options?.replace ?? false });
      } else {
        setStorePage(clamped);
      }
    },
    [syncUrl, activePageSize, activeDebouncedSearch, setSearchParams, setStorePage]
  );

  // Auto-clamp out-of-bounds page (e.g. ?page=99 or shrinking dataset after concurrent deletes)
  useEffect(() => {
    if (!isAuthenticated || loading) return;
    if (pageData.totalPages > 0 && activePage >= pageData.totalPages) {
      handlePageChange(pageData.totalPages - 1, { replace: true });
    }
  }, [isAuthenticated, loading, pageData.totalPages, activePage, handlePageChange]);

  const handlePageSizeChange = useCallback(
    (nextSize: number) => {
      if (syncUrl) {
        const next = buildCustomerSearchParams(0, nextSize, activeDebouncedSearch);
        setSearchParams(next, { replace: true });
      } else {
        setStorePageSize(nextSize);
      }
    },
    [syncUrl, activeDebouncedSearch, setSearchParams, setStorePageSize]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      if (syncUrl) {
        setUrlSearchInput(value);
      } else {
        setStoreSearchTerm(value);
      }
    },
    [syncUrl, setStoreSearchTerm]
  );

  const deleteCustomer = useCallback(
    async (customer: CustomerDto) => {
      const outcome = await storeDeleteCustomer(customer);
      if (syncUrl && outcome === 'page-decremented') {
        handlePageChange(Math.max(0, activePage - 1), { replace: true });
      }
    },
    [storeDeleteCustomer, syncUrl, handlePageChange, activePage]
  );

  const refresh = useCallback(() => {
    if (!isAuthenticated) return;
    void fetchCustomers();
    if (activeDebouncedSearch) {
      void fetchTotalCustomers();
    }
  }, [isAuthenticated, fetchCustomers, activeDebouncedSearch, fetchTotalCustomers]);

  const activeContent = isAuthenticated ? pageData.content : [];

  return {
    customers: activeContent,
    currentPage: isAuthenticated ? (pageData.number ?? activePage) : 0,
    totalPages: isAuthenticated ? pageData.totalPages : 0,
    totalElements: isAuthenticated ? pageData.totalElements : 0,
    pageSize: activePageSize,
    searchTerm: activeSearchTerm,
    debouncedSearch: activeDebouncedSearch,
    loading: isAuthenticated ? loading : false,
    error: isAuthenticated ? error : null,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
