import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  LogOut,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

interface Step2Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep2Auth: React.FC<Step2Props> = ({ onNext, onPrev }) => {
  const { user, isAuthenticated, login, logout, checkSession, loading, error, clearError } =
    useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(`¡Sesión iniciada correctamente como ${quickEmail}!`, 'success', 'Autenticación Exitosa', 5000);
    } catch {
      // Error handled by AuthContext
    }
  };

  const handleCustomLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    clearError();
    try {
      await login({ email, password });
      showToast(`¡Bienvenido! Sesión iniciada con ${email}.`, 'success', 'Autenticación Exitosa', 5000);
      setEmail('');
      setPassword('');
    } catch {
      // Error handled by AuthContext
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Sesión cerrada y cookie HttpOnly invalidada.', 'info', 'Sesión Finalizada', 5000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 2 de 5
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Autenticación y Control de Roles (RBAC)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Prueba la autenticación mediante cookies HttpOnly y evalúa los permisos de cada rol.
            </p>
          </div>

          {isAuthenticated && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Cerrar Sesión</span>
            </button>
          )}
        </div>

        {error && (
          <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <div>
              <p className="font-semibold">Error de autenticación</p>
              <p className="text-xs mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Active Session Card */}
        {isAuthenticated && user ? (
          <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-slate-50 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/70">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-semibold text-sm mb-4">
              <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>Sesión Activa Detectada (/api/auth/me)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Nombre</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Email</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.email}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Roles Asignados</span>
                <div className="flex items-center gap-1.5 mt-1">
                  {user.roles?.map((r) => (
                    <span
                      key={r}
                      className={`text-xs px-2 py-0.5 rounded font-semibold ${
                        r === 'ROLE_ADMIN'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                      }`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-indigo-100/60 dark:border-indigo-900/40 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Cookie <code>token</code> validada por Spring Security en cada petición
              </span>
              <button
                onClick={() => {
                  checkSession();
                  showToast('Sesión verificada contra /api/auth/me', 'info', 'Estado Actualizado', 3000);
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Re-verificar /api/auth/me
              </button>
            </div>
          </div>
        ) : (
          /* Quick Login Cards */
          <div className="mt-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Acceso Rápido con Cuentas de Prueba Preconfiguradas
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Prueba con 1 clic los dos roles predeterminados en <code>import.sql</code>:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Admin Quick Login */}
                <div className="p-5 rounded-2xl border-2 border-amber-200/80 dark:border-amber-800/80 bg-gradient-to-br from-amber-50/40 dark:from-amber-950/30 to-white dark:to-slate-900 hover:border-amber-400 dark:hover:border-amber-600 transition-all shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 flex items-center justify-center font-bold text-xs">
                          AD
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">Administrador Completo</h4>
                          <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">ROLE_ADMIN + ROLE_USER</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                        Full Access
                      </span>
                    </div>

                    <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <p><strong>Email:</strong> admin@example.com</p>
                      <p><strong>Permisos:</strong> CRUD de Clientes y Gestión total de Usuarios.</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleQuickLogin('admin@example.com', 'admin123')}
                    disabled={loading}
                    className="mt-4 w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Iniciar sesión como ADMIN</span>
                  </button>
                </div>

                {/* Standard User Quick Login */}
                <div className="p-5 rounded-2xl border-2 border-indigo-200/80 dark:border-indigo-800/80 bg-gradient-to-br from-indigo-50/40 dark:from-indigo-950/30 to-white dark:to-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                          US
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm">Usuario Estándar</h4>
                          <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-medium">ROLE_USER</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
                        Read Only
                      </span>
                    </div>

                    <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <p><strong>Email:</strong> user@example.com</p>
                      <p><strong>Permisos:</strong> Solo lectura de Clientes. Sin acceso a Usuarios.</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleQuickLogin('user@example.com', 'user123')}
                    disabled={loading}
                    className="mt-4 w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Iniciar sesión como USER</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Credentials Form */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">O ingresa con otras credenciales</h4>
              <form onSubmit={handleCustomLogin} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all cursor-pointer"
                >
                  {loading ? 'Verificando...' : 'Iniciar Sesión'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p>
            <strong>Arquitectura Segura:</strong> Las credenciales viajan cifradas hacia <code>/api/auth/login</code> y el servidor Spring Boot responde con una cabecera <code>Set-Cookie: token=...; HttpOnly; SameSite=Lax</code>. El token JWT jamás se expone en JavaScript ni en <code>localStorage</code>, protegiendo al usuario contra ataques XSS.
          </p>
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
            <span>Continuar al Paso 3: Módulo de Clientes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
