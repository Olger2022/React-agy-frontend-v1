import React from 'react';
import { useThemeStore } from '../../stores/useThemeStore';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const isDark = useThemeStore((state) => state.isDark);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={`Cambiar a modo ${isDark ? 'claro' : 'oscuro'}`}
      title={`Modo ${isDark ? 'oscuro activo. Cambiar a claro' : 'claro activo. Cambiar a oscuro'}`}
      className="relative inline-flex items-center justify-between w-16 h-8 px-1.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 shadow-inner group"
    >
      {/* Sun icon on left */}
      <Sun
        aria-hidden="true"
        className={`w-3.5 h-3.5 transition-colors ${!isDark ? 'text-amber-500' : 'text-slate-500'}`}
      />

      {/* Moon icon on right */}
      <Moon
        aria-hidden="true"
        className={`w-3.5 h-3.5 transition-colors ${isDark ? 'text-indigo-400' : 'text-slate-400'}`}
      />

      {/* Sliding thumb */}
      <span
        aria-hidden="true"
        className={`absolute top-1/2 -translate-y-1/2 left-1 w-6 h-6 rounded-full bg-white dark:bg-indigo-600 shadow-md flex items-center justify-center transition-transform duration-200 ${
          isDark ? 'translate-x-7.5' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5 text-white" aria-hidden="true" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
        )}
      </span>
    </button>
  );
};
