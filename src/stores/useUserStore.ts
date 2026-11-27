import { create } from 'zustand';
import { userApi } from '../api/user.api';
import { extractErrorMessage } from '../api/client';
import type { UserDto } from '../types';
import { useToastStore } from './useToastStore';

interface UserState {
  users: UserDto[];
  loading: boolean;
  fetchUsers: () => Promise<void>;
  createUser: (data: UserDto) => Promise<UserDto>;
  updateUser: (id: number, data: UserDto) => Promise<UserDto>;
  deleteUser: (user: UserDto) => Promise<void>;
  reset: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  loading: false,

  fetchUsers: async () => {
    set({ loading: true });
    try {
      const data = await userApi.getAll();
      set({ users: data });
    } catch (err) {
      useToastStore
        .getState()
        .showToast(extractErrorMessage(err), 'error', 'Error al cargar usuarios');
    } finally {
      set({ loading: false });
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

  reset: () => set({ users: [], loading: false }),
}));
