import React from 'react';
import { Sparkles } from 'lucide-react';

export const SummaryHeroBanner: React.FC = () => {
  return (
    <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-100 dark:shadow-none">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-lg font-bold">¡Frontend React 19 + Spring Boot 4 Operativo!</h3>
      </div>
      <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl leading-relaxed">
        Has completado el recorrido asistido. El cliente React cuenta con arquitectura en capas,
        tipos TypeScript sincronizados con los DTOs de Spring Boot, seguridad por cookies HttpOnly
        y diseño profesional con Tailwind CSS.
      </p>
    </div>
  );
};
