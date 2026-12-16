import React from 'react';
import { motion } from 'motion/react';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = () => {
  return (
    <div className="fixed inset-0 bg-[#040406] flex flex-col items-center justify-center z-[99999] p-6 select-none overflow-hidden font-sans">
      
      {/* Animation of 3 cards being shuffled */}
      <div className="relative w-32 h-44 mb-14 flex items-center justify-center">
        {/* Card 1 (Back left) */}
        <motion.div
          animate={{
            x: [-24, 24, -24],
            rotate: [-14, 14, -14],
            zIndex: [1, 3, 1]
          }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-24 h-36 rounded-2xl bg-gradient-to-tr from-teal-950 via-zinc-900 to-zinc-950 border border-teal-500/40 shadow-xl flex items-center justify-center"
        >
          <div className="w-10 h-14 rounded-lg border border-teal-500/20 bg-teal-500/5 flex items-center justify-center">
            <span className="text-teal-500/30 font-black text-xs">V</span>
          </div>
        </motion.div>

        {/* Card 2 (Back right) */}
        <motion.div
          animate={{
            x: [24, -24, 24],
            rotate: [14, -14, 14],
            zIndex: [2, 1, 2]
          }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.26 }}
          className="absolute w-24 h-36 rounded-2xl bg-gradient-to-tr from-emerald-950 via-zinc-900 to-zinc-950 border border-emerald-500/40 shadow-xl flex items-center justify-center"
        >
          <div className="w-10 h-14 rounded-lg border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-center">
            <span className="text-emerald-500/30 font-black text-xs">V</span>
          </div>
        </motion.div>

        {/* Card 3 (Center shuffling) */}
        <motion.div
          animate={{
            y: [0, -28, 0],
            scale: [1, 1.04, 1],
            zIndex: [3, 2, 3]
          }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.53 }}
          className="absolute w-24 h-36 rounded-2xl bg-zinc-950 border border-white/20 shadow-2xl flex items-center justify-center"
        >
          <div className="w-10 h-14 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center">
            <span className="text-white/30 font-black text-xs">V</span>
          </div>
        </motion.div>
      </div>

      {/* Filling loading bar */}
      <div className="w-64 max-w-full bg-zinc-900 border border-zinc-800 rounded-full h-2 overflow-hidden mb-6 relative">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="h-full bg-gradient-to-r from-teal-400 to-[#D2F53E] rounded-full"
        />
      </div>

      {/* The only text that should appear is loading packs */}
      <h2 className="text-xs font-black text-zinc-400 tracking-[0.3em] uppercase">
        loading packs...
      </h2>

    </div>
  );
};

export default LoadingScreen;
