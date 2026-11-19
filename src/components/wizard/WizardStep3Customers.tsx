import React, { useState, useEffect } from 'react';
import { customerApi } from '../../api/customer.api';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { CustomerDto } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';
import {
  UserPlus,
  Search,
  Trash2,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  Send,
  Sparkles,
} from 'lucide-react';

interface Step3Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep3Customers: React.FC<Step3Props> = ({ onNext, onPrev }) => {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<CustomerDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Sub-wizard state for creating a new customer
  const [showSubWizard, setShowSubWizard] = useState<boolean>(false);
  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Omit<CustomerDto, 'id'>>({
    name: '',
    lastname: '',
    email: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Styled Confirm Dialog state
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchCustomers = async () => {
    if (!isAuthenticated) {
      setCustomers([]);
      return;
    }
    setLoading(true);
    try {
      const data = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [isAuthenticated]);

  const handleRequestDelete = (customer: CustomerDto) => {
    if (!isAdmin) {
      showToast('Solo usuarios con rol ROLE_ADMIN pueden eliminar clientes (HTTP 403)', 'warning', 'Permiso Denegado');
      return;
    }
    setCustomerToDelete(customer);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete?.id) return;
    setDeleting(true);
    try {
      await customerApi.delete(customerToDelete.id);
      showToast(
        `Cliente "${customerToDelete.name} ${customerToDelete.lastname}" eliminado correctamente.`,
        'success',
        'Cliente Eliminado',
        5000
      );
      setCustomers((prev) => prev.filter((c) => c.id !== customerToDelete.id));
      setConfirmOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar cliente');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubWizardSubmit = async () => {
    if (!isAdmin) {
      showToast('Operación restringida: Solo usuarios con rol ROLE_ADMIN pueden crear clientes.', 'error', 'Acción Denegada');
      return;
    }

    setSubmitting(true);
    try {
      const created = await customerApi.create(formData);
      showToast(
        `¡Cliente "${created.name} ${created.lastname}" creado exitosamente con ID #${created.id}!`,
        'success',
        'Cliente Registrado',
        5000
      );
      setCustomers((prev) => [created, ...prev]);
      setShowSubWizard(false);
      setSubStep(1);
      setFormData({ name: '', lastname: '', email: '', phone: '' });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear cliente');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.lastname.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                Paso 3 de 5
              </span>
              <h2 className="text-xl font-bold text-slate-900">Módulo de Clientes (/api/customers)</h2>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Consulta de datos para cualquier usuario autenticado y creación/edición asistida para administradores.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchCustomers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refrescar</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => {
                  setShowSubWizard(!showSubWizard);
                  setSubStep(1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Cliente (Paso a Paso)'}</span>
              </button>
            )}
          </div>
        </div>

        {/* RBAC Notice */}
        {!isAuthenticated ? (
          <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Requiere Autenticación (HTTP 401)</p>
              <p className="text-xs text-amber-800 mt-0.5">
                Los endpoints de clientes están protegidos por Spring Security. Regresa al Paso 2 e inicia sesión como Administrador o Usuario Estándar.
              </p>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mt-6 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Conectado como <strong>{user?.name} (ROLE_USER)</strong>: Tienes permiso de consulta (`GET`), pero los botones de creación y eliminación están restringidos a `ROLE_ADMIN`.
            </span>
          </div>
        ) : null}

        {/* SUB-WIZARD FOR CUSTOMER CREATION */}
        {showSubWizard && isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 animate-fadeIn">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-indigo-200/60">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Asistente de Registro de Cliente</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className={`px-2 py-0.5 rounded ${subStep === 1 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>1. Nombres</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 2 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>2. Contacto</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 3 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600'}`}>3. Confirmar</span>
              </div>
            </div>

            {subStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600">
                  Ingresa el nombre y apellido del cliente (validación Jakarta: mínimo 2 caracteres).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Nombre *</label>
                    <input
                      type="text"
                      placeholder="Ej. Roberto"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Apellido *</label>
                    <input
                      type="text"
                      placeholder="Ej. Morales"
                      value={formData.lastname}
                      onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    disabled={formData.name.trim().length < 2 || formData.lastname.trim().length < 2}
                    onClick={() => setSubStep(2)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl"
                  >
                    Siguiente: Datos de Contacto &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600">
                  Ingresa el correo electrónico (único en la base de datos) y el teléfono opcional.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="roberto.morales@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Teléfono (opcional)</label>
                    <input
                      type="text"
                      placeholder="555-0199"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    onClick={() => setSubStep(1)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                  >
                    &larr; Volver
                  </button>
                  <button
                    disabled={!formData.email.includes('@')}
                    onClick={() => setSubStep(3)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl"
                  >
                    Siguiente: Revisar Payload JSON &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 3 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600">
                  Verifica el objeto JSON que será enviado a <code>POST /api/customers</code>:
                </p>
                <pre className="p-3.5 rounded-xl bg-slate-900 text-indigo-300 font-mono text-xs overflow-x-auto">
                  {JSON.stringify(formData, null, 2)}
                </pre>

                <div className="flex justify-between items-center pt-3">
                  <button
                    onClick={() => setSubStep(2)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg"
                  >
                    &larr; Volver a editar
                  </button>
                  <button
                    onClick={handleSubWizardSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Enviando a Spring Boot...' : 'Crear Cliente en Spring Boot'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Customers Table / Search */}
        <div className="mt-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar cliente por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 focus:bg-white transition-all"
              />
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {filteredCustomers.length} cliente{filteredCustomers.length !== 1 ? 's' : ''} cargados
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-700 text-xs uppercase font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nombre Completo</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Teléfono</th>
                  {isAdmin && <th className="px-4 py-3 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-4 py-8 text-center text-slate-400 text-xs">
                      Cargando clientes desde Spring Boot...
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 5 : 4} className="px-4 py-8 text-center text-slate-400 text-xs">
                      {isAuthenticated ? 'No se encontraron clientes.' : 'Inicia sesión para visualizar clientes.'}
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">#{c.id}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {c.name} {c.lastname}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{c.email}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{c.phone || '-'}</td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleRequestDelete(c)}
                            title="Eliminar cliente (ROLE_ADMIN)"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
          <button
            onClick={onPrev}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Paso Anterior</span>
          </button>

          <button
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition-all"
          >
            <span>Continuar al Paso 4: Módulo de Usuarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Styled UI Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar cliente del sistema?"
        message={`Esta acción eliminará de forma irreversible el registro de "${customerToDelete?.name} ${customerToDelete?.lastname}" (${customerToDelete?.email}).`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setCustomerToDelete(null);
        }}
      />
    </div>
  );
};
