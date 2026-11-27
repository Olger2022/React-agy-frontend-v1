import React from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { ThemeToggle } from '../common/ThemeToggle';
import { NavbarBrand } from './NavbarBrand';
import { NavbarLinks } from './NavbarLinks';
import { NavbarUserMenu } from './NavbarUserMenu';

export const Navbar: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const logout = useAuthStore((state) => state.logout);

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavbarBrand />
          <NavbarLinks isAdmin={isAdmin} />

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NavbarUserMenu
              isAuthenticated={isAuthenticated}
              user={user}
              onLogout={() => void logout()}
            />
          </div>
        </div>
      </div>
    </header>
  );
};
