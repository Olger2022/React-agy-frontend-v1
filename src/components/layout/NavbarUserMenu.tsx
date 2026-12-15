import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogIn, LogOut, ShieldCheck, User } from 'lucide-react';
import type { UserDto } from '../../types';
import { Badge } from '../common/ui/Badge';
import { buttonVariants } from '../common/ui/buttonStyles';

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
  const location = useLocation();
  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-2.5">
        <div
          title={user.email}
          className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80"
        >
          <div
            aria-hidden="true"
            className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shadow-xs text-white shrink-0 ${
              isAdmin
                ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                : 'bg-gradient-to-br from-indigo-600 to-violet-600'
            }`}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 max-w-[140px] truncate">
              {user.name}
            </span>
            <div className="mt-0.5">
              <Badge
                variant={isAdmin ? 'amber' : 'indigo'}
                className="px-1.5 py-0 text-[10px] rounded-full inline-flex items-center gap-1"
              >
                {isAdmin ? (
                  <>
                    <ShieldCheck className="w-2.5 h-2.5" aria-hidden="true" />
                    <span>Administrador</span>
                  </>
                ) : (
                  <>
                    <User className="w-2.5 h-2.5" aria-hidden="true" />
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
          aria-label="Cerrar sesión"
          className={buttonVariants({
            variant: 'danger',
            size: 'sm',
            className: 'rounded-xl shadow-sm shadow-rose-500/20',
          })}
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Cerrar Sesión</span>
        </button>
      </div>
    );
  }

  return (
    <NavLink
      to="/login"
      state={{ from: `${location.pathname}${location.search}` }}
      className={buttonVariants({ variant: 'primary', size: 'sm', className: 'px-4' })}
    >
      <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Iniciar Sesión</span>
    </NavLink>
  );
};
