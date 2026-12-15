import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { ThemeToggle } from '../common/ThemeToggle';
import { NavbarBrand } from './NavbarBrand';
import { DesktopNavbarLinks, MobileNavbarLinks } from './NavbarLinks';
import { NavbarUserMenu } from './NavbarUserMenu';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useToastStore((state) => state.showToast);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(location.pathname);

  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }

  if (!isAuthenticated && mobileMenuOpen) {
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    showToast('Has cerrado sesión correctamente.', 'info', 'Sesión Cerrada', 4000);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <NavbarBrand />
          <DesktopNavbarLinks isAuthenticated={isAuthenticated} isAdmin={isAdmin} />

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <NavbarUserMenu
              isAuthenticated={isAuthenticated}
              isAdmin={isAdmin}
              user={user}
              onLogout={() => void handleLogout()}
            />

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
                className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Menu className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {isAuthenticated && mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-200/70 dark:border-slate-800 animate-fadeIn">
            <MobileNavbarLinks
              isAuthenticated={isAuthenticated}
              isAdmin={isAdmin}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        )}
      </div>
    </header>
  );
};
