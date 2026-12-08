import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
}

interface ToastState {
  toast: ToastData | null;
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  hideToast: () => void;
}

let timerId: number | null = null;

function clearToastTimer(): void {
  if (timerId !== null) {
    window.clearTimeout(timerId);
    timerId = null;
  }
}

export const useToastStore = create<ToastState>((set, get) => ({
  toast: null,

  hideToast: () => {
    clearToastTimer();
    set({ toast: null });
  },

  showToast: (
    message: string,
    type: ToastType = 'success',
    title?: string,
    duration: number = 5000
  ) => {
    clearToastTimer();

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set({
      toast: { id, type, title, message, duration },
    });

    timerId = window.setTimeout(() => {
      get().hideToast();
    }, duration);
  },
}));
