import axios from 'axios';
import { create } from 'zustand';
import { userApi } from '../api/user.api';
import { extractErrorMessage } from '../api/client';
import type { UserDto } from '../types';
import { useToastStore } from './useToastStore';

interface UserState {
  users: UserDto[];
  loading: boolean;
  error: string | null;
  requestId: number;
  fetchUsers: () => Promise<void>;
  createUser: (data: UserDto) => Promise<UserDto>;
  updateUser: (id: number, data: UserDto) => Promise<UserDto>;
  deleteUser: (user: UserDto) => Promise<void>;
  reset: () => void;
}

let usersAbortController: AbortController | null = null;

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  loading: false,
  error: null,
  requestId: 0,

  fetchUsers: async () => {
    usersAbortController?.abort();
    const controller = new AbortController();
    usersAbortController = controller;

    const currentRequestId = get().requestId + 1;
    set({ requestId: currentRequestId, loading: true, error: null });
    try {
      const data = await userApi.getAll({ signal: controller.signal });
      if (get().requestId !== currentRequestId) return;
      set({ users: data, error: null });
    } catch (err) {
      if (axios.isCancel(err) || get().requestId !== currentRequestId) return;
      const msg = extractErrorMessage(err);
      set({ error: msg });
      useToastStore
        .getState()
        .showToast(msg, 'error', 'Error al cargar usuarios');
    } finally {
      if (usersAbortController === controller) {
        usersAbortController = null;
      }
      if (get().requestId === currentRequestId) {
        set({ loading: false });
      }
    }
  },

  createUser: async (data: UserDto) => {
    const created = await userApi.create(data);
    set((state) => ({ users: [created, ...state.users] }));
    useToastStore
      .getState()
      .showToast(
        `Usuario "${created.name}" registrado exitosamente con roles [${created.roles?.join(', ')}].`,
        'success',
        'Usuario Creado',
        5000
      );
    return created;
  },

  updateUser: async (id: number, data: UserDto) => {
    const updated = await userApi.update(id, data);
    set((state) => ({
      users: state.users.map((u) => (u.id === updated.id ? updated : u)),
    }));
    useToastStore
      .getState()
      .showToast(
        `Usuario "${updated.name}" actualizado correctamente con sus nuevos permisos.`,
        'success',
        'Usuario Modificado',
        5000
      );
    return updated;
  },

  deleteUser: async (user: UserDto) => {
    if (!user.id) return;
    await userApi.delete(user.id);
    set((state) => ({
      users: state.users.filter((u) => u.id !== user.id),
    }));
    useToastStore
      .getState()
      .showToast(
        `El usuario "${user.name}" (${user.email}) fue eliminado permanentemente.`,
        'success',
        'Usuario Eliminado',
        5000
      );
  },

  reset: () => {
    usersAbortController?.abort();
    usersAbortController = null;
    set((state) => ({ users: [], loading: false, error: null, requestId: state.requestId + 1 }));
  },
}));
