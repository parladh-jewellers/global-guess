import React from 'react';
import { motion } from 'motion/react';
import { Globe2 } from 'lucide-react';

export function Splash() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex flex-col items-center"
      >
        <div className="relative">
          <Globe2 className="w-20 h-20 text-blue-500 mb-6" />
          <motion.div
            className="absolute inset-0 border-2 border-blue-500 rounded-full"
            animate={{ scale: [1, 1.5], opacity: [1, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Global Guess</h1>
        <p className="text-zinc-400 text-lg">Think like the world.</p>
      </motion.div>
    </div>
  );
}
