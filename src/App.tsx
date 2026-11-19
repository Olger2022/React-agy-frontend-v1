import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/layout/Navbar';
import { WizardApp } from './components/wizard/WizardApp';
import { CustomersPage } from './pages/CustomersPage';
import { UsersPage } from './pages/UsersPage';
import { EndpointsPage } from './pages/EndpointsPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { Terminal } from 'lucide-react';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white">
            <Navbar />

            <main className="flex-1">
              <Routes>
                <Route path="/" element={<WizardApp />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/endpoints" element={<EndpointsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>

            <footer className="border-t border-slate-200 bg-white/70 py-6 mt-12 text-xs text-slate-500">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-indigo-600" />
                  <span>
                    <strong>Spring Boot 4.1</strong> REST API &middot; <strong>React 19</strong> Frontend Client &middot; <strong>Tailwind CSS</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span>Desarrollado para el curso de Spring Boot y React</span>
                </div>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
