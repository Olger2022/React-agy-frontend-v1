import React from 'react';
import { ShieldAlert } from 'lucide-react';

export const AdminRestrictedState: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4 text-center">
      <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
        Acceso Restringido (403 Forbidden)
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
        Esta vista está restringida exclusivamente a usuarios con rol <strong>ROLE_ADMIN</strong>.
        Inicia sesión con la cuenta de administrador para administrar usuarios y permisos.
      </p>
    </div>
  );
};
