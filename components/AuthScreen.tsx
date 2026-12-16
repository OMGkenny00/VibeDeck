import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Key, User, ArrowRight, UserCheck, Flame } from 'lucide-react';
import { playSynthSound } from '../services/audioService';

interface AuthScreenProps {
  onLoginSuccess: (username: string, isGuest: boolean) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [tab, setTab] = useState<'signin' | 'register'>('signin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage('Please fill in all credentials.');
      return;
    }
    
    setIsSubmitting(true);
    setErrorMessage('');
    
    // Simulating authentication delay
    setTimeout(() => {
      setIsSubmitting(false);
      playSynthSound('purchase');
      onLoginSuccess(username, false);
    }, 1500);
  };

  const handleGuestLogin = () => {
    playSynthSound('purchase');
    onLoginSuccess('VibeGuest', true);
  };

  return (
    <div className="fixed inset-0 bg-[#040406] z-[9999] flex flex-col items-center justify-center p-6 select-none overflow-hidden font-sans">
      
      {/* Background Ambience: Elegant Floating Holographic Cards */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px]" />
        
        {/* Floating holographic cards in background */}
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [5, 8, 5] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-12 w-28 h-40 rounded-xl border border-indigo-500/20 bg-indigo-950/5 shadow-[0_0_20px_rgba(99,102,241,0.05)] flex items-center justify-center"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-500/10 animate-pulse" />
        </motion.div>

        <motion.div
          animate={{ y: [0, 15, 0], rotate: [-10, -13, -10] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-20 right-12 w-32 h-44 rounded-xl border border-emerald-500/20 bg-emerald-950/5 shadow-[0_0_20px_rgba(16,185,129,0.05)] flex items-center justify-center"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 animate-pulse" />
        </motion.div>
      </div>

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-md bg-zinc-950/80 border border-zinc-900 rounded-3xl p-8 relative shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-xl z-10"
      >
        {/* Top subtle golden crown badge */}
        <div className="flex justify-center mb-6">
          <div className="px-3.5 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center gap-2 shadow-inner">
            <Shield className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-[8px] font-mono font-black text-zinc-400 tracking-[0.2em] uppercase">VibeDeck Crypt Engine</span>
          </div>
        </div>

        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center mb-8">
          {/* Square with circular corners containing full text logo on VibeDeck */}
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] bg-zinc-900 border border-zinc-800 flex flex-col items-center justify-center shadow-xl mb-3 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 via-transparent to-[#D2F53E]/10 pointer-events-none" />
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight uppercase font-sans leading-none text-center z-10 flex flex-col gap-0.5">
              <span className="text-white">Vibe</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-[#D2F53E]">Deck</span>
            </h1>
          </div>
          <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-[0.25em] mt-1.5 text-center">Premium Meme Artifact Trading Portal</p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-850/50 mb-6">
          <button
            onClick={() => { setTab('signin'); setErrorMessage(''); }}
            className={`flex-1 py-2.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
              tab === 'signin' 
                ? 'bg-zinc-800 text-white shadow-sm' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setTab('register'); setErrorMessage(''); }}
            className={`flex-1 py-2.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all duration-300 ${
              tab === 'register' 
                ? 'bg-zinc-800 text-white shadow-sm' 
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            Create Acc
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-[10px] font-mono uppercase tracking-wider text-center">
              {errorMessage}
            </div>
          )}

          <div>
            <label className="text-[8px] font-mono font-black text-zinc-500 uppercase tracking-widest ml-1">Username / Nickname</label>
            <div className="relative mt-1.5">
              <User className="absolute left-4 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter pilot name..."
                disabled={isSubmitting}
                className="w-full bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-850 focus:border-emerald-500/50 rounded-xl py-3 pl-11 pr-4 text-xs text-white placeholder-zinc-600 focus:outline-none transition-all focus:ring-1 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label className="text-[8px] font-mono font-black text-zinc-500 uppercase tracking-widest ml-1">Secure Password</label>
            <div className="relative mt-1.5">
              <Key className="absolute left-4 top-3.5 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSubmitting}
                className="w-full bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-850 focus:border-emerald-500/50 rounded-xl py-3 pl-11 pr-4 text-xs text-white placeholder-zinc-600 focus:outline-none transition-all focus:ring-1 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-white hover:bg-zinc-100 text-black font-black text-[10px] uppercase tracking-[0.25em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-98"
          >
            {isSubmitting ? (
              <span>Decrypting Portal...</span>
            ) : (
              <>
                <span>{tab === 'signin' ? 'AUTHORIZE PORTAL' : 'INITIALIZE ACCOUNT'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 h-[1px] bg-zinc-900" />
          <span className="px-3 font-mono text-[8px] text-zinc-600 uppercase tracking-widest">or</span>
          <div className="flex-1 h-[1px] bg-zinc-900" />
        </div>

        {/* Guest Action */}
        <div className="space-y-3">
          <button
            onClick={handleGuestLogin}
            disabled={isSubmitting}
            className="w-full py-4 rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-850 text-zinc-300 font-black text-[10px] uppercase tracking-[0.25em] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <UserCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Enter as Guest</span>
          </button>
          
          <p className="text-[7.5px] font-mono text-zinc-600 uppercase tracking-widest leading-relaxed text-center">
            * All local progress (Cards, XP, Coins) remains persisted in browser cache.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
