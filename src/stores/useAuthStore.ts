import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { extractErrorMessage, setUnauthorizedHandler } from '../api/client';
import type { LoginRequest, RegisterRequest, UserDto } from '../types';
import { useCustomerStore } from './useCustomerStore';
import { useInvoiceStore } from './useInvoiceStore';
import { useToastStore } from './useToastStore';
import { useUserStore } from './useUserStore';

interface AuthState {
  user: UserDto | null;
  loading: boolean;
  checkingSession: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  login: (credentials: LoginRequest) => Promise<UserDto>;
  register: (payload: RegisterRequest) => Promise<UserDto>;
  logout: () => Promise<void>;
  checkSession: () => Promise<UserDto | null>;
  clearError: () => void;
}

function getDerivedAuthState(user: UserDto | null) {
  const roles = user?.roles || [];
  return {
    user,
    isAuthenticated: !!user,
    isAdmin: roles.includes('ROLE_ADMIN'),
    isUser: roles.includes('ROLE_USER'),
  };
}

let checkSessionInFlight: Promise<UserDto | null> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  ...getDerivedAuthState(null),
  loading: false,
  checkingSession: true,
  error: null,

  checkSession: async () => {
    if (checkSessionInFlight) {
      return checkSessionInFlight;
    }

    checkSessionInFlight = (async () => {
      try {
        set({ checkingSession: true });
        const currentUser = await authApi.getMe();
        set({ ...getDerivedAuthState(currentUser), error: null });
        return currentUser;
      } catch {
        set(getDerivedAuthState(null));
        return null;
      } finally {
        checkSessionInFlight = null;
        set({ checkingSession: false });
      }
    })();

    return checkSessionInFlight;
  },

  login: async (credentials: LoginRequest) => {
    try {
      set({ loading: true, error: null });
      const response = await authApi.login(credentials);
      set(getDerivedAuthState(response.user));
      return response.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg });
      throw new Error(msg);
    } finally {
      set({ loading: false });
    }
  },

  register: async (payload: RegisterRequest) => {
    try {
      set({ loading: true, error: null });
      const response = await authApi.register(payload);
      set(getDerivedAuthState(response.user));
      return response.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg });
      throw new Error(msg);
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    try {
      set({ loading: true });
      await authApi.logout();
    } catch {
      // Even if logout fails, clear local state
    } finally {
      useCustomerStore.getState().reset();
      useInvoiceStore.getState().reset();
      useUserStore.getState().reset();
      set({ ...getDerivedAuthState(null), error: null, loading: false, checkingSession: false });
    }
  },

  clearError: () => {
    if (get().error !== null) {
      set({ error: null });
    }
  },
}));

setUnauthorizedHandler(() => {
  const { isAuthenticated } = useAuthStore.getState();
  if (!isAuthenticated) return;

  useCustomerStore.getState().reset();
  useInvoiceStore.getState().reset();
  useUserStore.getState().reset();
  useAuthStore.setState({
    ...getDerivedAuthState(null),
    error: null,
    loading: false,
    checkingSession: false,
  });
  useToastStore
    .getState()
    .showToast(
      'Tu sesión ha expirado. Inicia sesión nuevamente para continuar.',
      'warning',
      'Sesión Expirada',
      6000
    );
});
