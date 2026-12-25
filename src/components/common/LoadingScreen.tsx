import React from 'react';
import { motion } from 'motion/react';
import { Activity } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0f172a] text-white">
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="text-blue-400"
      >
        <Activity size={56} />
      </motion.div>
      <p className="mt-4 text-xs uppercase tracking-widest text-slate-400">
        Cargando SIGEB
      </p>
    </div>
  );
}
