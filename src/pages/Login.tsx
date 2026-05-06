import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Box, LogIn, ShieldCheck, Activity } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setError('Error al iniciar sesión. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen font-sans text-white relative items-center justify-center p-6">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 bg-[#0f172a]">
        <div className="absolute top-[10%] left-[10%] w-[40rem] h-[40rem] bg-blue-600/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[10%] right-[10%] w-[30rem] h-[30rem] bg-indigo-600/10 rounded-full blur-[80px]" />
      </div>

      <div className="flex flex-col md:flex-row w-full max-w-6xl glass overflow-hidden shadow-2xl">
        {/* Brand Side */}
        <div className="hidden md:flex flex-col justify-center w-1/2 p-16 border-r border-white/5 relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-4 mb-10">
              <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                <Box size={40} />
              </div>
              <h1 className="text-4xl font-bold tracking-tighter text-white">SIGEB <span className="font-light text-blue-400">v2.0</span></h1>
            </div>
            
            <h2 className="text-5xl font-black leading-tight mb-8 font-serif italic text-white/90">
              Excelencia en <br />
              <span className="text-blue-500">Gestión Clínica</span>
            </h2>
            
            <p className="text-lg text-slate-400 font-medium max-w-sm leading-relaxed mb-12">
              Transformamos la trazabilidad biomédica en una experiencia táctica de alto rendimiento.
            </p>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-blue-400">
                  <ShieldCheck size={24} />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Estándar 3100</p>
              </div>
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-green-400">
                  <Activity size={24} />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Tiempo Real</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Login Form Side */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 bg-white/[0.02]">
          <motion.div
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.8, delay: 0.2 }}
             className="w-full max-w-sm text-center"
          >
            <div className="md:hidden flex items-center justify-center gap-3 mb-10">
               <div className="bg-blue-600 p-2 rounded-xl text-white">
                 <Box size={24} />
               </div>
               <span className="text-2xl font-bold tracking-tight">SIGEB</span>
            </div>

            <h3 className="text-3xl font-bold mb-4 text-white">Acceso Central</h3>
            <p className="text-slate-500 font-medium mb-12 text-sm">Autenticación necesaria para terminales bioclínicos</p>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-widest rounded-2xl"
              >
                {error}
              </motion.div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-4 bg-blue-600 text-white py-4 px-8 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={20} className="group-hover:scale-110 transition-transform" />
                  Conectar por Google
                </>
              )}
            </button>

            <div className="mt-16 pt-10 border-t border-white/5">
              <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em] leading-relaxed italic">
                Secure Terminal Ops • Cluster 01 <br />
                Biomed Management Systems
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
