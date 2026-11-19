import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Lock, Mail, KeyRound, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, error, clearError, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    try {
      await login({ email, password });
      showToast(`¡Sesión iniciada correctamente con ${email}!`, 'success', 'Bienvenido', 5000);
      navigate('/');
    } catch {
      // error handled by context
    }
  };

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(`¡Autenticado como ${quickEmail}!`, 'success', 'Bienvenido', 5000);
      navigate('/');
    } catch {
      // error handled by context
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-100 mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Iniciar Sesión</h1>
          <p className="text-xs text-slate-500 mt-1">
            Autenticación con Spring Security mediante Cookies HttpOnly.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Demo Logins */}
        <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Accesos de Prueba Rápidos (1 Clic)</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickLogin('admin@example.com', 'admin123')}
              disabled={loading}
              className="p-3 text-left rounded-xl bg-white border border-amber-200 hover:border-amber-400 hover:bg-amber-50/40 transition-all text-xs shadow-2xs group"
            >
              <span className="font-bold text-amber-900 block group-hover:text-amber-700">Administrador</span>
              <span className="text-[10px] text-slate-500 block truncate">admin@example.com</span>
              <span className="text-[9px] font-mono bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded mt-1.5 inline-block">
                ROLE_ADMIN
              </span>
            </button>

            <button
              onClick={() => handleQuickLogin('user@example.com', 'user123')}
              disabled={loading}
              className="p-3 text-left rounded-xl bg-white border border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/40 transition-all text-xs shadow-2xs group"
            >
              <span className="font-bold text-indigo-950 block group-hover:text-indigo-700">Usuario Estándar</span>
              <span className="text-[10px] text-slate-500 block truncate">user@example.com</span>
              <span className="text-[9px] font-mono bg-indigo-100 text-indigo-800 px-1.5 py-0.2 rounded mt-1.5 inline-block">
                ROLE_USER
              </span>
            </button>
          </div>
        </div>

        {/* Custom Credentials Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Correo Electrónico</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contraseña</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="admin123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Autenticando...' : 'Iniciar Sesión'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
