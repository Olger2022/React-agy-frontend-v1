import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useAuthStore } from './stores/useAuthStore';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';
import { Navbar } from './components/layout/Navbar';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const CustomersPage = lazy(() =>
  import('./pages/CustomersPage').then((m) => ({ default: m.CustomersPage }))
);
const InvoicingPage = lazy(() =>
  import('./pages/InvoicingPage').then((m) => ({ default: m.InvoicingPage }))
);
const UsersPage = lazy(() =>
  import('./pages/UsersPage').then((m) => ({ default: m.UsersPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const CURRENT_YEAR = new Date().getFullYear();

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Panel Principal | GestiónPro',
  '/customers': 'Clientes | GestiónPro',
  '/invoices': 'Facturación | GestiónPro',
  '/users': 'Usuarios | GestiónPro',
  '/login': 'Iniciar Sesión | GestiónPro',
};

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse"
    >
      <div className="h-10 w-64 rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="h-48 rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
      <span className="sr-only">Cargando vista…</span>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const isLoginRoute = location.pathname === '/login';

  useEffect(() => {
    document.title = ROUTE_TITLES[location.pathname] ?? 'Página no encontrada | GestiónPro';
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-indigo-600 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>
      {!isLoginRoute && <Navbar />}
      <ToastContainer />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <ErrorBoundary key={location.pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/invoices" element={<InvoicingPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {!isLoginRoute && (
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 py-5 mt-12 text-xs text-slate-500 dark:text-slate-400 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>
                <strong translate="no" className="text-slate-700 dark:text-slate-200">
                  GestiónPro
                </strong>{' '}
                · Sistema de Administración Empresarial
              </span>
            </div>
            <div className="text-slate-400 dark:text-slate-500 tabular-nums">
              <span>© {CURRENT_YEAR} GestiónPro. Todos los derechos reservados.</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export function App() {
  const checkSession = useAuthStore((state) => state.checkSession);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
