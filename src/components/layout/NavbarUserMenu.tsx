import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import type { UserDto } from '../../types';
import { Badge } from '../common/ui/Badge';

interface NavbarUserMenuProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: UserDto | null;
  onLogout: () => void;
}

export const NavbarUserMenu: React.FC<NavbarUserMenuProps> = ({
  isAuthenticated,
  isAdmin,
  user,
  onLogout,
}) => {
  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {user.name}
            </span>
            <div className="mt-0.5">
              <Badge
                variant={isAdmin ? 'amber' : 'indigo'}
                className="px-1.5 py-0 text-[10px] rounded-full inline-flex items-center gap-1"
              >
                {isAdmin ? (
                  <>
                    <ShieldCheck className="w-2.5 h-2.5" />
                    <span>Administrador</span>
                  </>
                ) : (
                  <>
                    <User className="w-2.5 h-2.5" />
                    <span>Usuario</span>
                  </>
                )}
              </Badge>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Cerrar sesión"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 rounded-xl shadow-sm shadow-rose-500/20 hover:shadow-md hover:shadow-rose-500/25 transition-all cursor-pointer active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Cerrar Sesión</span>
        </button>
      </div>
    );
  }

  return (
    <NavLink
      to="/login"
      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl transition-all shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
    >
      <LogIn className="w-3.5 h-3.5" />
      <span>Iniciar Sesión</span>
    </NavLink>
  );
};
