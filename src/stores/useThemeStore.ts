import { create } from 'zustand';

export type Theme = 'light' | 'dark';

interface ThemeState {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage access restrictions (private mode / sandboxed iframe)
  }
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme: Theme, options?: { persist?: boolean }): void {
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.content = theme === 'dark' ? '#020617' : '#f8fafc';
    }
  }
  if (options?.persist !== false && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage quota/privacy restrictions
    }
  }
}

const initialTheme = getInitialTheme();
applyTheme(initialTheme, { persist: false });

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialTheme,
  isDark: initialTheme === 'dark',
  toggleTheme: () =>
    set((state) => {
      const next: Theme = state.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      return { theme: next, isDark: next === 'dark' };
    }),
  setTheme: (newTheme: Theme) => {
    applyTheme(newTheme);
    set({ theme: newTheme, isDark: newTheme === 'dark' });
  },
}));

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== 'theme') return;
    const syncedTheme: Theme | null =
      event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null;
    if (!syncedTheme) return;
    if (useThemeStore.getState().theme !== syncedTheme) {
      applyTheme(syncedTheme, { persist: false });
      useThemeStore.setState({ theme: syncedTheme, isDark: syncedTheme === 'dark' });
    }
  });
}
