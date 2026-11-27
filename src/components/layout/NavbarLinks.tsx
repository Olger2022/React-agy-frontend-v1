import React from 'react';
import { NavLink } from 'react-router-dom';
import { Server, UserCheck, Users, Wand2 } from 'lucide-react';
import { Badge } from '../common/ui/Badge';

interface NavbarLinksProps {
  isAdmin: boolean;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
    isActive
      ? 'bg-indigo-600 text-white shadow-xs'
      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
  }`;

export const NavbarLinks: React.FC<NavbarLinksProps> = ({ isAdmin }) => {
  return (
    <nav className="flex items-center gap-1 sm:gap-2">
      <NavLink to="/" end className={navLinkClass}>
        <Wand2 className="w-4 h-4" />
        <span>Asistente Wizard</span>
      </NavLink>

      <NavLink to="/customers" className={navLinkClass}>
        <Users className="w-4 h-4" />
        <span>Clientes</span>
      </NavLink>

      {isAdmin && (
        <NavLink to="/users" className={navLinkClass}>
          <UserCheck className="w-4 h-4" />
          <span>Usuarios</span>
          <Badge variant="amber" className="px-1.5 py-0.2">
            ADMIN
          </Badge>
        </NavLink>
      )}

      <NavLink
        to="/endpoints"
        className={({ isActive }) => `hidden md:flex ${navLinkClass({ isActive })}`}
      >
        <Server className="w-4 h-4" />
        <span>Endpoints</span>
      </NavLink>
    </nav>
  );
};
