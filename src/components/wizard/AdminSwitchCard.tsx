import React from 'react';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { Button } from '../common/ui/Button';

interface AdminSwitchCardProps {
  currentUserEmail?: string;
  onSwitchToAdmin: () => void;
}

export const AdminSwitchCard: React.FC<AdminSwitchCardProps> = ({
  currentUserEmail,
  onSwitchToAdmin,
}) => {
  return (
    <div className="mt-6 p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200">
      <div className="flex items-start gap-3">
        <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-base">Acceso Restringido (HTTP 403 Forbidden)</h3>
          <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
            En <code>SecurityConfig.java</code>, la ruta <code>/api/users/**</code> requiere la
            autoridad <code>ROLE_ADMIN</code>.
            {currentUserEmail ? (
              <>
                {' '}
                Tu usuario actual <strong>({currentUserEmail})</strong> solo posee el rol{' '}
                <code>ROLE_USER</code>.
              </>
            ) : (
              <> No has iniciado sesión aún.</>
            )}
          </p>
          <div className="mt-4">
            <Button
              type="button"
              variant="amber"
              size="sm"
              onClick={onSwitchToAdmin}
              leftIcon={<KeyRound className="w-3.5 h-3.5" />}
              className="px-4 font-semibold"
            >
              Cambiar de perfil a ADMIN (admin@example.com)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
