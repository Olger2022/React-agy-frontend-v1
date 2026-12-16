import { create } from 'zustand';
import { authApi, extractErrorMessage, setUnauthorizedHandler } from '../services/apis';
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
  checkSession: (options?: { silent?: boolean }) => Promise<UserDto | null>;
  clearError: () => void;
}

const AUTH_SYNC_STORAGE_KEY = 'gestionpro_auth_sync';

function broadcastAuthSync(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(AUTH_SYNC_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function resetDomainStores(): void {
  useCustomerStore.getState().reset();
  useInvoiceStore.getState().reset();
  useUserStore.getState().reset();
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

  checkSession: async (options?: { silent?: boolean }) => {
    if (checkSessionInFlight) {
      return checkSessionInFlight;
    }

    const silent = options?.silent ?? false;

    checkSessionInFlight = (async () => {
      try {
        if (!silent) {
          set({ checkingSession: true });
        }
        const currentUser = await authApi.getSession();
        if (!currentUser) {
          if (get().isAuthenticated) {
            resetDomainStores();
          }
          set(getDerivedAuthState(null));
          return null;
        }
        const prevIsAdmin = get().isAdmin;
        const nextDerived = getDerivedAuthState(currentUser);
        if (prevIsAdmin && !nextDerived.isAdmin) {
          useUserStore.getState().reset();
        }
        set({ ...nextDerived, error: null });
        return currentUser;
      } catch {
        if (get().isAuthenticated) {
          resetDomainStores();
        }
        set(getDerivedAuthState(null));
        return null;
      } finally {
        checkSessionInFlight = null;
        if (!silent || get().checkingSession) {
          set({ checkingSession: false });
        }
      }
    })();

    return checkSessionInFlight;
  },

  login: async (credentials: LoginRequest) => {
    try {
      set({ loading: true, error: null });
      const response = await authApi.login(credentials);
      resetDomainStores();
      set({ ...getDerivedAuthState(response.user), checkingSession: false });
      broadcastAuthSync();
      return response.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg });
      throw new Error(msg, { cause: err });
    } finally {
      set({ loading: false });
    }
  },

  register: async (payload: RegisterRequest) => {
    try {
      set({ loading: true, error: null });
      const response = await authApi.register(payload);
      resetDomainStores();
      set({ ...getDerivedAuthState(response.user), checkingSession: false });
      broadcastAuthSync();
      return response.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg });
      throw new Error(msg, { cause: err });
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
      resetDomainStores();
      set({ ...getDerivedAuthState(null), error: null, loading: false, checkingSession: false });
      broadcastAuthSync();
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

  resetDomainStores();
  useAuthStore.setState({
    ...getDerivedAuthState(null),
    error: null,
    loading: false,
    checkingSession: false,
  });
  broadcastAuthSync();
  useToastStore
    .getState()
    .showToast(
      'Tu sesión ha expirado. Inicia sesión nuevamente para continuar.',
      'warning',
      'Sesión Expirada',
      6000
    );
});

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== AUTH_SYNC_STORAGE_KEY) return;
    void useAuthStore.getState().checkSession({ silent: true });
  });
}
