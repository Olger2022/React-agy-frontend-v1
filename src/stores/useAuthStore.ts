import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { extractErrorMessage } from '../api/client';
import type { LoginRequest, UserDto } from '../types';
import { useCustomerStore } from './useCustomerStore';
import { useUserStore } from './useUserStore';

interface AuthState {
  user: UserDto | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  login: (credentials: LoginRequest) => Promise<UserDto>;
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

export const useAuthStore = create<AuthState>((set) => ({
  ...getDerivedAuthState(null),
  loading: true,
  error: null,

  checkSession: async () => {
    try {
      set({ loading: true });
      const currentUser = await authApi.getMe();
      set({ ...getDerivedAuthState(currentUser), error: null });
      return currentUser;
    } catch {
      set(getDerivedAuthState(null));
      return null;
    } finally {
      set({ loading: false });
    }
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

  logout: async () => {
    try {
      set({ loading: true });
      await authApi.logout();
    } catch {
      // Even if logout fails, clear local state
    } finally {
      useCustomerStore.getState().reset();
      useUserStore.getState().reset();
      set({ ...getDerivedAuthState(null), error: null, loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
