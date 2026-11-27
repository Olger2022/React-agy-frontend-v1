import { useCallback, useEffect, useRef } from 'react';
import { useCustomerStore } from '../stores/useCustomerStore';

interface UsePaginatedCustomersOptions {
  isAuthenticated: boolean;
  initialPageSize?: number;
}

export function usePaginatedCustomers({
  isAuthenticated,
  initialPageSize,
}: UsePaginatedCustomersOptions) {
  const pageData = useCustomerStore((state) => state.pageData);
  const page = useCustomerStore((state) => state.page);
  const pageSize = useCustomerStore((state) => state.pageSize);
  const sort = useCustomerStore((state) => state.sort);
  const searchTerm = useCustomerStore((state) => state.searchTerm);
  const debouncedSearch = useCustomerStore((state) => state.debouncedSearch);
  const loading = useCustomerStore((state) => state.loading);

  const fetchCustomers = useCustomerStore((state) => state.fetchCustomers);
  const setPage = useCustomerStore((state) => state.setPage);
  const setPageSize = useCustomerStore((state) => state.setPageSize);
  const setSearchTerm = useCustomerStore((state) => state.setSearchTerm);
  const setDebouncedSearch = useCustomerStore((state) => state.setDebouncedSearch);
  const createCustomer = useCustomerStore((state) => state.createCustomer);
  const updateCustomer = useCustomerStore((state) => state.updateCustomer);
  const deleteCustomer = useCustomerStore((state) => state.deleteCustomer);

  const appliedInitialSizeRef = useRef(false);

  useEffect(() => {
    if (!appliedInitialSizeRef.current && initialPageSize !== undefined && initialPageSize !== pageSize) {
      appliedInitialSizeRef.current = true;
      setPageSize(initialPageSize);
    } else {
      appliedInitialSizeRef.current = true;
    }
  }, [initialPageSize, pageSize, setPageSize]);

  // Debounce search input to avoid firing a request on every keystroke
  useEffect(() => {
    const trimmed = searchTerm.trim();
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, trimmed ? 300 : 0);

    return () => window.clearTimeout(timer);
  }, [searchTerm, setDebouncedSearch]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void fetchCustomers();
  }, [isAuthenticated, page, pageSize, sort, debouncedSearch, fetchCustomers]);

  const refresh = useCallback(() => {
    if (!isAuthenticated) return;
    void fetchCustomers();
  }, [isAuthenticated, fetchCustomers]);

  const activeContent = isAuthenticated ? pageData.content : [];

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
    handlePageChange: setPage,
    handlePageSizeChange: setPageSize,
    handleSearchChange: setSearchTerm,
    createCustomer,
    updateCustomer,
    deleteCustomer,
  };
}
