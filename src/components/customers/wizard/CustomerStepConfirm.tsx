import React from 'react';
import type { CustomerDto } from '../../../types';
import { SubWizardFooter } from '../../common/form/SubWizardFooter';
import { JsonPreview } from '../../common/ui/JsonPreview';

interface CustomerStepConfirmProps {
  payload: Omit<CustomerDto, 'id'>;
  submitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export const CustomerStepConfirm: React.FC<CustomerStepConfirmProps> = ({
  payload,
  submitting,
  onBack,
  onSubmit,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-600 dark:text-slate-400">
        Verifica el objeto JSON que será enviado a <code>POST /api/customers</code>:
      </p>
      <JsonPreview data={payload} accent="indigo" />
      <SubWizardFooter
        onBack={onBack}
        backLabel="← Volver a editar"
        onSubmit={onSubmit}
        submitLabel="Crear Cliente en Spring Boot"
        submitting={submitting}
        submittingLabel="Enviando a Spring Boot..."
      />
    </div>
  );
};
