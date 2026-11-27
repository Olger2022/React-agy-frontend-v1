import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastData {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}

interface ToastState {
  toast: ToastData | null;
  progress: number;
  showToast: (message: string, type?: ToastType, title?: string, duration?: number) => void;
  hideToast: () => void;
}

let timerId: number | null = null;
let intervalId: number | null = null;

function clearToastTimers(): void {
  if (timerId !== null) {
    window.clearTimeout(timerId);
    timerId = null;
  }
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

export const useToastStore = create<ToastState>((set, get) => ({
  toast: null,
  progress: 100,

  hideToast: () => {
    clearToastTimers();
    set({ toast: null, progress: 100 });
  },

  showToast: (
    message: string,
    type: ToastType = 'success',
    title?: string,
    duration: number = 5000
  ) => {
    clearToastTimers();

    const id = Date.now().toString();
    set({
      toast: { id, type, title, message, duration },
      progress: 100,
    });

    const intervalStep = 50;
    const decrement = (intervalStep / duration) * 100;

    intervalId = window.setInterval(() => {
      set((state) => {
        if (state.progress <= decrement) {
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
          return { progress: 0 };
        }
        return { progress: state.progress - decrement };
      });
    }, intervalStep);

    timerId = window.setTimeout(() => {
      get().hideToast();
    }, duration);
  },
}));
