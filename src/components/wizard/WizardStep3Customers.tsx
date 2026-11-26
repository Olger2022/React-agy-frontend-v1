import React, { useState } from 'react';
import { customerApi } from '../../api/customer.api';
import { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePaginatedCustomers } from '../../hooks/usePaginatedCustomers';
import type { CustomerDto } from '../../types';
import { CustomerModal } from '../customers/CustomerModal';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Pagination } from '../common/Pagination';
import {
  UserPlus,
  Search,
  Edit2,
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

  const {
    customers,
    currentPage,
    totalPages,
    totalElements,
    pageSize,
    searchTerm,
    loading,
    refresh,
    handlePageChange,
    handlePageSizeChange,
    handleSearchChange,
    handleAfterCreate,
    handleAfterUpdate,
    handleAfterDelete,
  } = usePaginatedCustomers({ isAuthenticated, initialPageSize: 5 });

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);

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

  const handleOpenEdit = (customer: CustomerDto) => {
    if (!isAdmin) {
      showToast('Solo usuarios con rol ROLE_ADMIN pueden editar clientes (HTTP 403)', 'warning', 'Permiso Denegado');
      return;
    }
    setSelectedCustomer(customer);
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (data: CustomerDto) => {
    if (selectedCustomer?.id == null) return;
    const updated = await customerApi.update(selectedCustomer.id, data);
    handleAfterUpdate();
    showToast(
      `Cliente "${updated.name} ${updated.lastname}" modificado exitosamente.`,
      'success',
      'Cliente Modificado',
      5000
    );
  };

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
      handleAfterDelete();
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
      handleAfterCreate();
      setShowSubWizard(false);
      setSubStep(1);
      setFormData({ name: '', lastname: '', email: '', phone: '' });
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear cliente');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 3 de 5
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Módulo de Clientes (/api/customers)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Consulta de datos para cualquier usuario autenticado y creación/edición asistida para administradores.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer disabled:opacity-50"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Cliente (Paso a Paso)'}</span>
              </button>
            )}
          </div>
        </div>

        {/* RBAC Notice */}
        {!isAuthenticated ? (
          <div className="mt-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Requiere Autenticación (HTTP 401)</p>
              <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                Los endpoints de clientes están protegidos por Spring Security. Regresa al Paso 2 e inicia sesión como Administrador o Usuario Estándar.
              </p>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="mt-6 p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>
              Conectado como <strong>{user?.name} (ROLE_USER)</strong>: Tienes permiso de consulta (`GET`), pero los botones de creación, edición y eliminación están restringidos a `ROLE_ADMIN`.
            </span>
          </div>
        ) : null}

        {/* SUB-WIZARD FOR CUSTOMER CREATION */}
        {showSubWizard && isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border-2 border-indigo-200 dark:border-indigo-800 animate-fadeIn">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-indigo-200/60 dark:border-indigo-800/60">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Asistente de Registro de Cliente</h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className={`px-2 py-0.5 rounded ${subStep === 1 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>1. Nombres</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 2 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>2. Contacto</span>
                &rarr;
                <span className={`px-2 py-0.5 rounded ${subStep === 3 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>3. Confirmar</span>
              </div>
            </div>

            {subStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Ingresa el nombre y apellido del cliente (validación Jakarta: mínimo 2 caracteres).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre *</label>
                    <input
                      type="text"
                      placeholder="Ej. Roberto"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Apellido *</label>
                    <input
                      type="text"
                      placeholder="Ej. Morales"
                      value={formData.lastname}
                      onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    disabled={formData.name.trim().length < 2 || formData.lastname.trim().length < 2}
                    onClick={() => setSubStep(2)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Siguiente: Datos de Contacto &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Ingresa el correo electrónico (único en la base de datos) y el teléfono opcional.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Email *</label>
                    <input
                      type="email"
                      placeholder="roberto.morales@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Teléfono (opcional)</label>
                    <input
                      type="text"
                      placeholder="555-0199"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-3">
                  <button
                    onClick={() => setSubStep(1)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    &larr; Volver
                  </button>
                  <button
                    disabled={!formData.email.includes('@')}
                    onClick={() => setSubStep(3)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-50 text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Siguiente: Revisar Payload JSON &rarr;
                  </button>
                </div>
              </div>
            )}

            {subStep === 3 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Verifica el objeto JSON que será enviado a <code>POST /api/customers</code>:
                </p>
                <pre className="p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 text-indigo-300 font-mono text-xs overflow-x-auto border border-slate-800">
                  {JSON.stringify(formData, null, 2)}
                </pre>

                <div className="flex justify-between items-center pt-3">
                  <button
                    onClick={() => setSubStep(2)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    &larr; Volver a editar
                  </button>
                  <button
                    onClick={handleSubWizardSubmit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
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
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar cliente por nombre, apellido, email o teléfono..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all"
              />
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {totalElements} cliente{totalElements !== 1 ? 's' : ''} en total
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Nombre Completo</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Teléfono</th>
                    {isAdmin && <th className="px-4 py-3 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loading ? (
                    <tr>
                      <td colSpan={isAdmin ? 5 : 4} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                        Cargando clientes desde Spring Boot...
                      </td>
                    </tr>
                  ) : customers.length === 0 ? (
                    <tr>
                      <td colSpan={isAdmin ? 5 : 4} className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                        {isAuthenticated ? 'No se encontraron clientes.' : 'Inicia sesión para visualizar clientes.'}
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 font-mono text-xs text-slate-400 dark:text-slate-500">#{c.id}</td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {c.name} {c.lastname}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{c.email}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">{c.phone || '-'}</td>
                        {isAdmin && (
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(c)}
                                title="Editar cliente (ROLE_ADMIN)"
                                className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleRequestDelete(c)}
                                title="Eliminar cliente (ROLE_ADMIN)"
                                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {isAuthenticated && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalElements={totalElements}
                pageSize={pageSize}
                onPageChange={handlePageChange}
                onPageSizeChange={handlePageSizeChange}
                loading={loading}
              />
            )}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onPrev}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Paso Anterior</span>
          </button>

          <button
            onClick={onNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-medium text-sm rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <span>Continuar al Paso 4: Módulo de Usuarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edit Customer Modal */}
      <CustomerModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedCustomer(null);
        }}
        onSave={handleSaveEdit}
        initialData={selectedCustomer}
      />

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
