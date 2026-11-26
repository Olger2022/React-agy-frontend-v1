import { useCallback, useEffect, useRef, useState } from 'react';
import { customerApi } from '../api/customer.api';
import { extractErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { CustomerDto, PageResponse } from '../types';

interface UsePaginatedCustomersOptions {
  isAuthenticated: boolean;
  initialPageSize?: number;
  initialSort?: string;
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

export function usePaginatedCustomers({
  isAuthenticated,
  initialPageSize = 10,
  initialSort = 'id,asc',
}: UsePaginatedCustomersOptions) {
  const { showToast } = useToast();

  const [pageData, setPageData] = useState<PageResponse<CustomerDto>>(() =>
    createEmptyPage(initialPageSize)
  );
  const [page, setPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);
  const [sort] = useState<string>(initialSort);
  const [searchTerm, setSearchTermState] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const requestIdRef = useRef<number>(0);

  // Debounce search input to avoid firing a request on every keystroke
  useEffect(() => {
    const trimmed = searchTerm.trim();
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, trimmed ? 300 : 0);

    return () => window.clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (!isAuthenticated) {
      requestIdRef.current += 1;
      return;
    }

    const currentRequestId = ++requestIdRef.current;
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const data = await customerApi.getPage({
          page,
          size: pageSize,
          sort,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
        });
        if (!active || currentRequestId !== requestIdRef.current) return;
        setPageData(data);
      } catch (err) {
        if (!active || currentRequestId !== requestIdRef.current) return;
        showToast(extractErrorMessage(err), 'error', 'Error al cargar clientes');
      } finally {
        if (active && currentRequestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [isAuthenticated, page, pageSize, sort, debouncedSearch, refreshTick, showToast]);

  const refresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(Math.max(0, newPage));
  }, []);

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPageSize(newSize);
    setPage(0);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTermState(value);
    setPage(0);
  }, []);

  const handleAfterCreate = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleAfterUpdate = useCallback(() => {
    refresh();
  }, [refresh]);

  const activeContent = isAuthenticated ? pageData.content : [];

  const handleAfterDelete = useCallback(() => {
    // If deleting the last remaining row on a page > 0, step back one page
    if (activeContent.length <= 1 && page > 0) {
      setPage((p) => Math.max(0, p - 1));
    } else {
      refresh();
    }
  }, [activeContent.length, page, refresh]);

  return {
    customers: activeContent,
    currentPage: isAuthenticated ? (pageData.number ?? page) : 0,
    totalPages: isAuthenticated ? pageData.totalPages : 0,
    totalElements: isAuthenticated ? pageData.totalElements : 0,
    pageSize,
    searchTerm,
    debouncedSearch,
    loading: isAuthenticated ? loading : false,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    handleAfterCreate,
    handleAfterUpdate,
    handleAfterDelete,
  };
}
