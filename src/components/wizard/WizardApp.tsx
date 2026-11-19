import React, { useState } from 'react';
import { WizardStep1Health } from './WizardStep1Health';
import { WizardStep2Auth } from './WizardStep2Auth';
import { WizardStep3Customers } from './WizardStep3Customers';
import { WizardStep4Users } from './WizardStep4Users';
import { WizardStep5Summary } from './WizardStep5Summary';
import { Server, Lock, Users, UserCheck, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Diagnóstico', subtitle: 'Conexión Spring Boot', icon: Server },
  { id: 2, title: 'Autenticación', subtitle: 'Cookies & Roles', icon: Lock },
  { id: 3, title: 'Clientes', subtitle: 'CRUD & Jakarta', icon: Users },
  { id: 4, title: 'Usuarios', subtitle: 'Gestión ADMIN', icon: UserCheck },
  { id: 5, title: 'Resumen', subtitle: 'Vistas Finales', icon: CheckCircle2 },
];

export const WizardApp: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight sm:text-4xl transition-colors">
          Asistente de Integración Frontend
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 transition-colors">
          Guía paso a paso para construir, validar y explorar la aplicación React conectada con la API Spring Boot.
        </p>
      </div>

      {/* Stepper Navigation */}
      <div className="mb-8">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-slate-200 dark:bg-slate-800 -z-10 transition-colors" />

          {STEPS.map((step) => {
            const Icon = step.icon;
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;

            return (
              <button
                key={step.id}
                onClick={() => setCurrentStep(step.id)}
                className="group flex flex-col items-center focus:outline-none cursor-pointer"
              >
                <div
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-all shadow-xs ${
                    isCurrent
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950/70 scale-105'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-800 group-hover:border-indigo-300 dark:group-hover:border-indigo-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="mt-2 text-center hidden md:block">
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : isCompleted
                        ? 'text-slate-800 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">{step.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Step View */}
      <div className="transition-all duration-300">
        {currentStep === 1 && <WizardStep1Health onNext={() => setCurrentStep(2)} />}
        {currentStep === 2 && (
          <WizardStep2Auth onNext={() => setCurrentStep(3)} onPrev={() => setCurrentStep(1)} />
        )}
        {currentStep === 3 && (
          <WizardStep3Customers onNext={() => setCurrentStep(4)} onPrev={() => setCurrentStep(2)} />
        )}
        {currentStep === 4 && (
          <WizardStep4Users onNext={() => setCurrentStep(5)} onPrev={() => setCurrentStep(3)} />
        )}
        {currentStep === 5 && (
          <WizardStep5Summary
            onPrev={() => setCurrentStep(4)}
            onRestart={() => setCurrentStep(1)}
          />
        )}
      </div>
    </div>
  );
};
