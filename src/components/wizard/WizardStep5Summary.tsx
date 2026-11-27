import React from 'react';
import { Code2, Server, ShieldCheck, UserCheck, Users } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { Button } from '../common/ui/Button';
import { Card } from '../common/ui/Card';
import { SummaryHeroBanner } from './SummaryHeroBanner';
import { SummaryNavCard } from './SummaryNavCard';
import { SummaryStatusCard } from './SummaryStatusCard';
import { WizardStepFooter } from './WizardStepFooter';
import { WizardStepHeader } from './WizardStepHeader';

interface Step5Props {
  onPrev: () => void;
  onRestart: () => void;
}

export const WizardStep5Summary: React.FC<Step5Props> = ({ onPrev, onRestart }) => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8">
        <WizardStepHeader
          badgeText="Paso 5 de 5"
          badgeClassName="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
          title="Resumen y Conexión Completada"
          subtitle="La integración del frontend React con la API Spring Boot está lista y validada."
          actions={
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onRestart}
              className="bg-slate-100 dark:bg-slate-800 border-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              Reiniciar Asistente
            </Button>
          }
        />

        <SummaryHeroBanner />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <SummaryStatusCard
            label="Sesión Actual"
            value={isAuthenticated && user ? user.name : 'Sin Sesión'}
            detail={isAuthenticated && user ? user.email : 'Inicia sesión para interactuar'}
            indicator={<ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
          />
          <SummaryStatusCard
            label="Nivel de Acceso (RBAC)"
            value={
              isAdmin
                ? 'ADMIN (Acceso Total)'
                : isAuthenticated
                ? 'USER (Solo Lectura)'
                : 'Público'
            }
            detail="Control de rutas y botones activos"
            indicator={<span className="w-2 h-2 rounded-full bg-emerald-500" />}
          />
          <SummaryStatusCard
            label="Transporte Seguro"
            value="Cookies HttpOnly"
            detail="SameSite=Lax & withCredentials"
            indicator={<Server className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
          />
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4">
            Explora las Vistas de Gestión Completas
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryNavCard
              to="/customers"
              icon={<Users className="w-5 h-5" />}
              iconWrapperClassName="bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400"
              title="Vista de Clientes"
              description="Tabla responsiva completa, buscador en tiempo real y modal de creación/edición."
              linkLabel="Abrir Clientes"
            />

            <SummaryNavCard
              to="/users"
              disabled={!isAdmin}
              icon={<UserCheck className="w-5 h-5" />}
              iconWrapperClassName="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400"
              title="Vista de Usuarios"
              description={
                isAdmin
                  ? 'Administración de cuentas de acceso y asignación de roles de seguridad.'
                  : 'Requiere rol ROLE_ADMIN. Inicia sesión con la cuenta de administrador para acceder.'
              }
              linkLabel="Abrir Usuarios (ADMIN)"
              linkClassName="text-amber-700 dark:text-amber-400"
              cardHoverClassName="hover:border-amber-500 dark:hover:border-amber-400 hover:bg-amber-50/20 dark:hover:bg-amber-950/20"
            />

            <SummaryNavCard
              to="/endpoints"
              icon={<Code2 className="w-5 h-5" />}
              iconWrapperClassName="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              title="Endpoints y DTOs"
              description="Catálogo de rutas REST de Spring Boot, payloads JSON y códigos de respuesta."
              linkLabel="Ver Catálogo"
              linkClassName="text-slate-800 dark:text-slate-200"
              cardHoverClassName="hover:border-slate-800 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40"
            />
          </div>
        </div>

        <WizardStepFooter onPrev={onPrev} />
      </Card>
    </div>
  );
};
