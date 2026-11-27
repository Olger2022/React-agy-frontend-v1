import React from 'react';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { JsonPreview } from '../../common/ui/JsonPreview';
import { RoleBadge } from '../roles/RoleBadge';

interface UserStepConfirmProps {
  roles: string[];
  previewPayload: {
    name: string;
    email: string;
    password: string;
    roles: string[];
  };
  submitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export const UserStepConfirm: React.FC<UserStepConfirmProps> = ({
  roles,
  previewPayload,
  submitting,
  onBack,
  onSubmit,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/60 border border-amber-200 dark:border-amber-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200">
        <span>Rol asignado por defecto al registrar un usuario:</span>
        <RoleBadge roles={roles} mode="summary" />
      </div>

      <JsonPreview data={previewPayload} accent="amber" />

      <SubWizardFooter
        onBack={onBack}
        onSubmit={onSubmit}
        submitLabel="Registrar Usuario en Spring Boot"
        submitting={submitting}
        submittingLabel="Registrando Usuario..."
      />
    </div>
  );
};
