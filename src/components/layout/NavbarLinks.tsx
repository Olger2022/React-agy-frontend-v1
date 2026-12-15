import React from 'react';
import { NavLink } from 'react-router-dom';
import { FileText, LayoutDashboard, UserCog, Users, type LucideIcon } from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Panel Principal', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Clientes', icon: Users },
  { to: '/invoices', label: 'Facturación', icon: FileText },
  { to: '/users', label: 'Usuarios', icon: UserCog, adminOnly: true },
];

interface NavbarLinksLayoutProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  onNavigate?: () => void;
}

function getLinkClass(isActive: boolean, layoutClass: string) {
  return `flex items-center gap-2.5 rounded-xl text-sm font-semibold transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${layoutClass} ${
    isActive
      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-white hover:bg-indigo-50/80 dark:hover:bg-slate-800/80'
  }`;
}

function renderNavItems(isAdmin: boolean, layoutClass: string, onNavigate?: () => void) {
  return NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin).map(
    ({ to, label, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={onNavigate}
        className={({ isActive }) => getLinkClass(isActive, layoutClass)}
      >
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </NavLink>
    )
  );
}

export const DesktopNavbarLinks: React.FC<Omit<NavbarLinksLayoutProps, 'onNavigate'>> = ({
  isAuthenticated,
  isAdmin,
}) => {
  if (!isAuthenticated) return null;

  return (
    <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-2">
      {renderNavItems(isAdmin, 'px-4 py-2')}
    </nav>
  );
};

export const MobileNavbarLinks: React.FC<NavbarLinksLayoutProps> = ({
  isAuthenticated,
  isAdmin,
  onNavigate,
}) => {
  if (!isAuthenticated) return null;

  return (
    <nav aria-label="Navegación móvil" className="flex flex-col gap-1.5">
      {renderNavItems(isAdmin, 'w-full px-4 py-2.5', onNavigate)}
    </nav>
  );
};
