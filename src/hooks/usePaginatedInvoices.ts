import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import type { InvoiceDto } from '../types';

const ALLOWED_PAGE_SIZES = new Set([5, 10, 20, 50]);
const DEFAULT_PAGE_SIZE = 10;

interface UsePaginatedInvoicesOptions {
  isAuthenticated: boolean;
  initialPageSize?: number;
  syncUrl?: boolean;
}

function buildInvoiceSearchParams(
  page: number,
  pageSize: number,
  query: string,
  customerId: number | null
): URLSearchParams {
  const next = new URLSearchParams();
  if (page > 0) next.set('page', String(page + 1));
  if (pageSize !== DEFAULT_PAGE_SIZE) next.set('size', String(pageSize));
  if (query) next.set('q', query);
  if (customerId !== null && customerId > 0) next.set('customerId', String(customerId));
  return next;
}

export function usePaginatedInvoices({
  isAuthenticated,
  initialPageSize = DEFAULT_PAGE_SIZE,
  syncUrl = true,
}: UsePaginatedInvoicesOptions) {
  const [searchParams, setSearchParams] = useSearchParams();

  const pageData = useInvoiceStore((state) => state.pageData);
  const storePage = useInvoiceStore((state) => state.page);
  const storePageSize = useInvoiceStore((state) => state.pageSize);
  const sort = useInvoiceStore((state) => state.sort);
  const storeSearchTerm = useInvoiceStore((state) => state.searchTerm);
  const storeDebouncedSearch = useInvoiceStore((state) => state.debouncedSearch);
  const storeCustomerId = useInvoiceStore((state) => state.customerId);
  const loading = useInvoiceStore((state) => state.loading);
  const error = useInvoiceStore((state) => state.error);

  const fetchInvoices = useInvoiceStore((state) => state.fetchInvoices);
  const fetchTotalInvoices = useInvoiceStore((state) => state.fetchTotalInvoices);
  const setStorePage = useInvoiceStore((state) => state.setPage);
  const setStorePageSize = useInvoiceStore((state) => state.setPageSize);
  const setStoreSearchTerm = useInvoiceStore((state) => state.setSearchTerm);
  const setStoreDebouncedSearch = useInvoiceStore((state) => state.setDebouncedSearch);
  const setStoreCustomerId = useInvoiceStore((state) => state.setCustomerId);
  const hydrateFilters = useInvoiceStore((state) => state.hydrateFilters);
  const createInvoice = useInvoiceStore((state) => state.createInvoice);
  const updateInvoice = useInvoiceStore((state) => state.updateInvoice);
  const storeDeleteInvoice = useInvoiceStore((state) => state.deleteInvoice);

  const rawPage = Number(searchParams.get('page'));
  const rawSize = Number(searchParams.get('size'));
  const rawCustomerId = Number(searchParams.get('customerId'));
  const urlPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage - 1 : 0;
  const urlPageSize = ALLOWED_PAGE_SIZES.has(rawSize) ? rawSize : initialPageSize;
  const urlQuery = (searchParams.get('q') ?? '').trim();
  const urlCustomerId =
    Number.isInteger(rawCustomerId) && rawCustomerId > 0 ? rawCustomerId : null;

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
  const activeCustomerId = syncUrl ? urlCustomerId : storeCustomerId;

  useEffect(() => {
    const trimmed = activeSearchTerm.trim();
    if (trimmed === activeDebouncedSearch) return;

    const timer = window.setTimeout(() => {
      if (syncUrl) {
        const next = buildInvoiceSearchParams(0, activePageSize, trimmed, activeCustomerId);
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
    activeCustomerId,
    syncUrl,
    setSearchParams,
    setStoreDebouncedSearch,
  ]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (syncUrl) {
      hydrateFilters({
        page: activePage,
        pageSize: activePageSize,
        search: activeDebouncedSearch,
        customerId: activeCustomerId,
      });
    }
    void fetchInvoices();
  }, [
    isAuthenticated,
    syncUrl,
    activePage,
    activePageSize,
    activeDebouncedSearch,
    activeCustomerId,
    sort,
    hydrateFilters,
    fetchInvoices,
  ]);

  const handlePageChange = useCallback(
    (nextPage: number, options?: { replace?: boolean }) => {
      const clamped = Math.max(0, nextPage);
      if (syncUrl) {
        const next = buildInvoiceSearchParams(
          clamped,
          activePageSize,
          activeDebouncedSearch,
          activeCustomerId
        );
        setSearchParams(next, { replace: options?.replace ?? false });
      } else {
        setStorePage(clamped);
      }
    },
    [
      syncUrl,
      activePageSize,
      activeDebouncedSearch,
      activeCustomerId,
      setSearchParams,
      setStorePage,
    ]
  );

  // Auto-clamp out-of-bounds page (e.g. ?page=99 or shrinking dataset)
  useEffect(() => {
    if (!isAuthenticated || loading) return;
    if (pageData.totalPages > 0 && activePage >= pageData.totalPages) {
      handlePageChange(pageData.totalPages - 1, { replace: true });
    }
  }, [isAuthenticated, loading, pageData.totalPages, activePage, handlePageChange]);

  const handlePageSizeChange = useCallback(
    (nextSize: number) => {
      if (syncUrl) {
        const next = buildInvoiceSearchParams(
          0,
          nextSize,
          activeDebouncedSearch,
          activeCustomerId
        );
        setSearchParams(next, { replace: true });
      } else {
        setStorePageSize(nextSize);
      }
    },
    [syncUrl, activeDebouncedSearch, activeCustomerId, setSearchParams, setStorePageSize]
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

  const handleCustomerFilterChange = useCallback(
    (nextCustomerId: number | null) => {
      if (syncUrl) {
        const next = buildInvoiceSearchParams(
          0,
          activePageSize,
          activeDebouncedSearch,
          nextCustomerId
        );
        setSearchParams(next, { replace: false });
      } else {
        setStoreCustomerId(nextCustomerId);
      }
    },
    [syncUrl, activePageSize, activeDebouncedSearch, setSearchParams, setStoreCustomerId]
  );

  const clearFilters = useCallback(() => {
    if (syncUrl) {
      setUrlSearchInput('');
      setPrevUrlQuery('');
      const next = buildInvoiceSearchParams(0, activePageSize, '', null);
      setSearchParams(next, { replace: true });
    } else {
      hydrateFilters({ page: 0, search: '', customerId: null });
    }
  }, [syncUrl, activePageSize, setSearchParams, hydrateFilters]);

  const deleteInvoice = useCallback(
    async (invoice: InvoiceDto) => {
      const outcome = await storeDeleteInvoice(invoice);
      if (syncUrl && outcome === 'page-decremented') {
        handlePageChange(Math.max(0, activePage - 1), { replace: true });
      }
    },
    [storeDeleteInvoice, syncUrl, handlePageChange, activePage]
  );

  const refresh = useCallback(() => {
    if (!isAuthenticated) return;
    void fetchInvoices();
    if (activeDebouncedSearch || activeCustomerId !== null) {
      void fetchTotalInvoices();
    }
  }, [isAuthenticated, fetchInvoices, activeDebouncedSearch, activeCustomerId, fetchTotalInvoices]);

  return {
    invoices: isAuthenticated ? pageData.content : [],
    currentPage: isAuthenticated ? (pageData.number ?? activePage) : 0,
    totalPages: isAuthenticated ? pageData.totalPages : 0,
    totalElements: isAuthenticated ? pageData.totalElements : 0,
    pageSize: activePageSize,
    searchTerm: activeSearchTerm,
    debouncedSearch: activeDebouncedSearch,
    customerId: activeCustomerId,
    loading: isAuthenticated ? loading : false,
    error: isAuthenticated ? error : null,
    refresh,
    clearFilters,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    handleCustomerFilterChange,
    createInvoice,
    updateInvoice,
    deleteInvoice,
  };
}
