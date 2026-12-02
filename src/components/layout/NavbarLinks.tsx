import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UserCog, Users } from 'lucide-react';

interface NavbarLinksProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  mobile?: boolean;
  onNavigate?: () => void;
}

const getLinkClass = (isActive: boolean, mobile: boolean) =>
  `flex items-center gap-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
    mobile ? 'w-full px-4 py-2.5' : 'px-4 py-2'
  } ${
    isActive
      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-white hover:bg-indigo-50/80 dark:hover:bg-slate-800/80'
  }`;

export const NavbarLinks: React.FC<NavbarLinksProps> = ({
  isAuthenticated,
  isAdmin,
  mobile = false,
  onNavigate,
}) => {
  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className={mobile ? 'flex flex-col gap-1.5' : 'hidden md:flex items-center gap-2'}>
      <NavLink
        to="/"
        end
        onClick={onNavigate}
        className={({ isActive }) => getLinkClass(isActive, mobile)}
      >
        <LayoutDashboard className="w-4 h-4 shrink-0" />
        <span>Panel Principal</span>
      </NavLink>

      <NavLink
        to="/customers"
        onClick={onNavigate}
        className={({ isActive }) => getLinkClass(isActive, mobile)}
      >
        <Users className="w-4 h-4 shrink-0" />
        <span>Clientes</span>
      </NavLink>

      {isAdmin && (
        <NavLink
          to="/users"
          onClick={onNavigate}
          className={({ isActive }) => getLinkClass(isActive, mobile)}
        >
          <UserCog className="w-4 h-4 shrink-0" />
          <span>Usuarios</span>
        </NavLink>
      )}

    </nav>
  );
};
