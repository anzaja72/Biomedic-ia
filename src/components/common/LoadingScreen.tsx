import React from 'react';
import { motion } from 'motion/react';
import { Activity } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F5F5F5]">
      <motion.div
        animate={{ scale: [1, 1.2, 1], rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="text-[#141414]"
      >
        <Activity size={64} />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 font-mono text-xs uppercase tracking-widest text-[#8E9299]"
      >
        SIGEB: Sistema de Gestión Biomédica
      </motion.p>
    </div>
  );
}
