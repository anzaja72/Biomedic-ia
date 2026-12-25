import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Box, LogIn, Sparkles } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import { startDemoSession } from '../lib/session';
import { resetDemoDatabase } from '../lib/demoStore';

export default function Login({ onDemoStart }: { onDemoStart: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setError('No se pudo iniciar sesión con Google. Puedes entrar en modo demostración.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    resetDemoDatabase();
    startDemoSession();
    onDemoStart();
  };

  return (
    <div className="flex min-h-screen font-sans text-white relative items-center justify-center p-6">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-[#0f172a]">
        <div className="absolute top-[10%] left-[10%] w-[40rem] h-[40rem] bg-blue-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[10%] right-[10%] w-[30rem] h-[30rem] bg-indigo-600/10 rounded-full blur-[80px]" />
      </div>

      <div className="w-full max-w-lg glass p-8 md:p-10 shadow-2xl">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-600 p-3 rounded-2xl text-white">
              <Box size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">SIGEB</h1>
              <p className="text-sm text-slate-400">Gestión biomédica fácil, con asistente</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-3">Entra y pide lo que necesitas</h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Consulta equipos, programa mantenimientos y genera reportes hablando con el asistente o usando el menú.
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-2xl">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-blue-600 text-white py-4 px-8 rounded-2xl font-bold hover:bg-blue-500 transition-all disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={18} />
                Entrar con Google
              </>
            )}
          </button>

          <button
            onClick={handleDemo}
            className="mt-3 w-full flex items-center justify-center gap-3 bg-white/5 border border-white/10 text-white py-4 px-8 rounded-2xl font-bold hover:bg-white/10 transition-all"
          >
            <Sparkles size={18} />
            Probar en modo demostración
          </button>
        </motion.div>
      </div>
    </div>
  );
}
