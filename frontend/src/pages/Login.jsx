import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Fingerprint, Lock, Mail, ArrowRight, Loader2, UserPlus, Send } from 'lucide-react';
import useAuth from '../store/useAuth';

const Login = () => {
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('terrasuite2025');
  const { login, isLoading, error } = useAuth();

  const handleNext = (e) => {
    e.preventDefault();
    if (username.trim()) setStep(2);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    await login(username, password);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#050913]">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950 via-navy-900 to-[#1a110d] opacity-90"></div>
        {/* Decorative blur orbs */}
        <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-terracotta/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-[20%] right-[20%] w-[500px] h-[500px] bg-blue-900/20 rounded-full mix-blend-screen filter blur-[120px] animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Glass Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card p-10"
        >
          {/* Logo / Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-terracotta/10 border border-terracotta/20 mb-6 shadow-glow-terracotta relative overflow-hidden group">
              <div className="absolute inset-0 bg-shimmer animate-shimmer"></div>
              <span className="text-3xl font-bold text-terracotta relative z-10">TS</span>
            </div>
            <h1 className="text-3xl font-semibold text-white tracking-tight">TerraSuite</h1>
            <p className="text-slate-400 mt-2 font-medium">Hotel Management System</p>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

          <div className="relative h-[200px]">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.form 
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleNext}
                  className="absolute inset-0 flex flex-col"
                >
                  <div className="relative flex-1">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Staff ID or Username"
                      className="w-full h-14 bg-navy-900/50 border border-white/10 rounded-xl pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-terracotta/50 focus:ring-1 focus:ring-terracotta/50 transition-all text-lg"
                      autoFocus
                    />
                  </div>
                  <button 
                    type="submit"
                    className="mt-6 w-full h-14 bg-white text-navy-950 rounded-xl font-semibold text-lg flex items-center justify-center hover:bg-slate-200 transition-colors group"
                  >
                    Continue
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.form>
              ) : (
                <motion.form 
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleLogin}
                  className="absolute inset-0 flex flex-col"
                >
                  <div className="relative flex-1">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full h-14 bg-navy-900/50 border border-white/10 rounded-xl pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:border-terracotta/50 focus:ring-1 focus:ring-terracotta/50 transition-all text-lg font-mono tracking-widest"
                      autoFocus
                    />
                  </div>
                  <div className="mt-6 grid grid-cols-5 gap-3 h-14">
                    <button 
                      type="button"
                      onClick={() => setStep(1)}
                      className="col-span-1 bg-navy-800 border border-white/10 rounded-xl flex items-center justify-center hover:bg-navy-700 transition-colors text-slate-400"
                    >
                      <ArrowRight className="w-5 h-5 rotate-180" />
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="col-span-4 bg-terracotta text-white rounded-xl font-semibold text-lg flex items-center justify-center hover:bg-terracotta-light transition-colors disabled:opacity-70 shadow-glow-terracotta relative overflow-hidden"
                    >
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Sign In'}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
          
          {/* OTP Option */}
          <div className="mt-8 text-center">
            <button className="inline-flex items-center justify-center w-full py-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 hover:from-blue-500/30 hover:to-purple-500/30 border border-blue-500/30 text-white transition-all group font-medium text-sm">
              <Send className="w-4 h-4 mr-2 text-blue-400 group-hover:scale-110 transition-transform" />
              Sign in with OTP
            </button>
          </div>

        </motion.div>

        {/* Create Account Button */}
        <motion.button 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="w-full mt-4 py-4 rounded-xl border border-white/5 bg-[#0f172a]/80 hover:bg-[#1e293b] text-slate-300 font-medium transition-all flex items-center justify-center gap-2"
        >
          <UserPlus className="w-5 h-5 text-slate-400" />
          New here? Create an Account
        </motion.button>
      </div>
    </div>
  );
};

export default Login;
