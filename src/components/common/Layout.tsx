import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Box,
  Calendar,
  BookOpen,
  FileText,
  LogOut,
  Menu,
  X,
  User,
  Sparkles,
} from 'lucide-react';
import { logout } from '../../lib/firebase';
import { clearDemoSession } from '../../lib/session';
import { motion, AnimatePresence } from 'motion/react';
import AgentPanel from '../agent/AgentPanel';
import { useAgent } from '../../context/AgentContext';

interface LayoutUser {
  displayName: string | null;
  photoURL?: string | null;
}

interface LayoutProps {
  user: LayoutUser | null;
  role: string | null;
  demo?: boolean;
}

export default function Layout({ user, role, demo }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { setOpen } = useAgent();

  const handleLogout = async () => {
    clearDemoSession();
    if (!demo) await logout();
    navigate('/login');
    window.location.reload();
  };

  const navItems = [
    { name: 'Inicio', path: '/', icon: LayoutDashboard },
    { name: 'Inventario', path: '/assets', icon: Box },
    { name: 'Mantenimiento', path: '/maintenance', icon: Calendar },
    { name: 'Capacitación', path: '/trainings', icon: BookOpen },
    { name: 'Reportes', path: '/reports', icon: FileText },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const pageTitle =
    navItems.find((item) => isActive(item.path))?.name ||
    (location.pathname.startsWith('/assets/') ? 'Ficha del equipo' : 'SIGEB');

  return (
    <div className="flex h-screen font-sans text-white overflow-hidden">
      <aside className="hidden md:flex flex-col w-64 glass m-4 mr-0 p-6 z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg text-white font-bold shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            <Box size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">SIGEB</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-400">Gestión biomédica</p>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive(item.path)
                  ? 'bg-white/10 text-white border border-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon size={18} />
              {item.name}
            </Link>
          ))}
        </nav>

        <button
          onClick={() => setOpen(true)}
          className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Sparkles size={16} />
          Hablar con SIGEB
        </button>

        <div className="mt-auto pt-6 border-t border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
              ) : (
                <User size={18} className="text-slate-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.displayName || 'Usuario'}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">
                {demo ? 'Modo demostración' : role || 'Técnico'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="md:hidden absolute top-0 left-0 right-0 h-16 glass m-2 mb-0 px-4 flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1 rounded text-white">
            <Box size={16} />
          </div>
          <span className="font-bold tracking-tight">SIGEB</span>
        </div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-white/70">
          <Menu size={24} />
        </button>
      </div>

      <main className="flex-1 flex flex-col min-w-0 h-full p-4 relative">
        <header className="hidden md:flex h-16 glass mb-4 px-6 items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">{pageTitle}</h2>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">
              Pide una acción o usa el menú
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-xs font-bold transition-colors"
          >
            Nueva acción
          </button>
        </header>

        <div className="flex-1 overflow-y-auto pt-16 md:pt-0 pb-44 md:pb-10">
          <div className="container mx-auto p-4 md:p-0 max-w-7xl">
            <Outlet />
          </div>
        </div>

        <nav className="md:hidden fixed bottom-2 left-2 right-2 glass flex items-center justify-around h-16 px-2 z-20 shadow-2xl">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
                isActive(item.path) ? 'text-white' : 'text-slate-500'
              }`}
            >
              <item.icon size={18} />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>
      </main>

      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 bottom-0 w-64 glass m-2 z-40 p-6 flex flex-col"
            >
              <div className="flex justify-end mb-8">
                <button onClick={() => setIsSidebarOpen(false)} className="p-2">
                  <X size={24} />
                </button>
              </div>

              <nav className="space-y-3 flex-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-base font-medium ${
                      isActive(item.path) ? 'bg-white/10 text-white' : 'text-slate-400'
                    }`}
                  >
                    <item.icon size={20} />
                    {item.name}
                  </Link>
                ))}
              </nav>

              <div className="pt-6 border-t border-white/10">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 text-base font-medium text-red-400"
                >
                  <LogOut size={20} />
                  Cerrar sesión
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AgentPanel />
    </div>
  );
}
