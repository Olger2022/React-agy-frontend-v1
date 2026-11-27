import React from 'react';
import { Layers } from 'lucide-react';
import { Badge } from '../common/ui/Badge';

export const NavbarBrand: React.FC = () => {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-100 dark:shadow-none">
        <Layers className="w-5 h-5" />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 dark:text-white text-lg tracking-tight">
            Spring-React
          </span>
          <Badge variant="indigo" className="rounded-full">
            Wizard v1.0
          </Badge>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
          Spring Boot 4 API + React 19 Client
        </p>
      </div>
    </div>
  );
};
