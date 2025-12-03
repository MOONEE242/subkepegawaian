
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, User, ArrowRight, ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Username wajib diisi');
      return;
    }
    // Validation: Username must be 'admin'
    if (username.toLowerCase() !== 'admin') {
      setError('Username tidak ditemukan. Gunakan "admin".');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleBack = () => {
    setError('');
    setStep(1);
    setPassword('');
    setShowPassword(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Password wajib diisi');
      return;
    }

    // Password validation logic
    if (password !== 'Papua2025') {
      setError('Kata sandi salah. Harap coba lagi.');
      return;
    }
    
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      onLogin();
    }, 1000);
  };

  // Custom Logo Component designed for Earth Theme
  const PapuaLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="earthGradient" x1="0" y1="0" x2="100" y2="100">
          <stop offset="0%" stopColor="#5f6f65" /> {/* Granite */}
          <stop offset="100%" stopColor="#c9a77c" /> {/* Tan */}
        </linearGradient>
      </defs>
      
      {/* Base Shield */}
      <path d="M50 5 L90 25 V50 C90 75 50 95 50 95 C50 95 10 75 10 50 V25 L50 5 Z" fill="url(#earthGradient)" />
      
      {/* Internal Shield detail */}
      <path d="M50 15 L80 30 V50 C80 70 50 85 50 85 C50 85 20 70 20 50 V30 L50 15 Z" stroke="#f4f1e8" strokeWidth="2" fill="none" opacity="0.5"/>

      {/* Abstract Bird/Plant motif */}
      <path d="M50 35 V75" stroke="#f4f1e8" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 55 L30 40" stroke="#f4f1e8" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 55 L70 40" stroke="#f4f1e8" strokeWidth="5" strokeLinecap="round" />
      
      {/* Top accent */}
      <circle cx="50" cy="25" r="5" fill="#591f0a" fillOpacity="0.8" />
    </svg>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-earth-linen dark:bg-earth-granite relative overflow-hidden font-sans transition-colors duration-300">
        {/* Background Animation */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-earth-tan/20 dark:bg-earth-tan/10 rounded-full mix-blend-multiply dark:mix-blend-overlay filter blur-3xl animate-blob" />
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-earth-granite/10 dark:bg-earth-linen/5 rounded-full mix-blend-multiply dark:mix-blend-overlay filter blur-3xl animate-blob animation-delay-2000" />
            <div className="absolute -bottom-8 left-1/3 w-96 h-96 bg-earth-walnut/10 dark:bg-black/20 rounded-full mix-blend-multiply dark:mix-blend-overlay filter blur-3xl animate-blob animation-delay-4000" />
        </div>

        <motion.div 
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="w-full max-w-md bg-white dark:bg-earth-walnut/20 backdrop-blur-xl p-10 rounded-3xl shadow-2xl relative z-10 mx-4"
        >
            <div className="text-center mb-10">
                <motion.div 
                  initial={{ rotate: -10, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.8 }}
                  className="w-24 h-24 mx-auto mb-6"
                >
                    <PapuaLogo className="w-full h-full drop-shadow-lg" />
                </motion.div>
                <h1 className="text-3xl font-bold text-earth-walnut dark:text-earth-linen tracking-tight">Sistem Kepegawaian</h1>
                <p className="text-earth-walnut/70 dark:text-earth-linen/70 text-sm mt-2 font-medium">Biro Umum & Adm. Pimpinan<br/>Pemerintah Provinsi Papua</p>
            </div>

            <div className="relative min-h-[220px]">
              <AnimatePresence mode="wait">
                {step === 1 ? (
                  <motion.form 
                    key="step1"
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleNext} 
                    className="space-y-6"
                  >
                    <div>
                        <label className="block text-sm font-bold text-earth-walnut dark:text-earth-linen mb-2 text-left">Username</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-earth-tan dark:text-earth-tan/80" />
                            </div>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="block w-full pl-11 pr-4 py-3.5 rounded-xl border-2 border-transparent bg-earth-linen/50 dark:bg-black/20 text-earth-walnut dark:text-earth-linen placeholder-earth-walnut/40 dark:placeholder-earth-linen/30 focus:outline-none focus:ring-0 focus:bg-white dark:focus:bg-black/40 focus:border-earth-tan transition-all duration-300"
                                placeholder="Masukan Username (admin)"
                                autoFocus
                            />
                        </div>
                        {error && <p className="text-red-500 text-xs mt-2 text-left animate-pulse">{error}</p>}
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-4 px-6 rounded-xl shadow-lg shadow-earth-tan/20 text-sm font-bold text-white bg-earth-tan hover:bg-earth-tan/90 dark:bg-earth-tan dark:hover:bg-earth-tan/90 transition-all transform hover:scale-[1.02] active:scale-95"
                    >
                        <span className="flex items-center gap-2">Lanjut <ArrowRight className="w-4 h-4"/></span>
                    </button>
                  </motion.form>
                ) : (
                  <motion.form 
                    key="step2"
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    onSubmit={handleSubmit} 
                    className="space-y-6"
                  >
                    {/* User Profile Summary */}
                    <div className="bg-earth-linen/50 dark:bg-black/20 p-4 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white dark:bg-white/10 flex items-center justify-center text-earth-tan shadow-sm">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="flex flex-col text-left">
                           <span className="text-xs text-earth-walnut/60 dark:text-earth-linen/60 font-medium">Masuk sebagai</span>
                           <span className="text-sm font-bold text-earth-walnut dark:text-earth-linen truncate max-w-[150px]">{username}</span>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={handleBack}
                        className="text-xs text-earth-tan hover:text-earth-walnut dark:text-earth-tan hover:underline font-bold px-2"
                      >
                        Ubah
                      </button>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-earth-walnut dark:text-earth-linen mb-2 text-left">Kata Sandi</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-earth-tan dark:text-earth-tan/80" />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-11 pr-12 py-3.5 rounded-xl border-2 border-transparent bg-earth-linen/50 dark:bg-black/20 text-earth-walnut dark:text-earth-linen placeholder-earth-walnut/40 dark:placeholder-earth-linen/30 focus:outline-none focus:ring-0 focus:bg-white dark:focus:bg-black/40 focus:border-earth-tan transition-all duration-300"
                                placeholder="••••••••"
                                autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute inset-y-0 right-0 pr-4 flex items-center text-earth-walnut/40 dark:text-earth-linen/40 hover:text-earth-tan transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        {error && <p className="text-red-500 text-xs mt-2 text-left animate-pulse">{error}</p>}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                          type="button"
                          onClick={handleBack}
                          className="flex-none px-4 py-3.5 rounded-xl bg-earth-linen/50 dark:bg-white/5 text-earth-walnut dark:text-earth-linen hover:bg-earth-linen dark:hover:bg-white/10 transition-colors"
                      >
                          <ArrowLeft className="w-5 h-5" />
                      </button>
                      <button
                          type="submit"
                          disabled={loading}
                          className="flex-1 flex justify-center py-3.5 px-4 rounded-xl shadow-lg shadow-earth-tan/20 text-sm font-bold text-white bg-earth-tan hover:bg-earth-tan/90 dark:bg-earth-tan dark:hover:bg-earth-tan/90 transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                      >
                          {loading ? (
                              <LoaderIcon />
                          ) : (
                              <span className="flex items-center gap-2">Masuk Sistem <ArrowRight className="w-4 h-4"/></span>
                          )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
            
            <p className="mt-10 text-center text-[10px] text-earth-walnut/40 dark:text-earth-linen/30 font-semibold tracking-wider uppercase">
                &copy; {new Date().getFullYear()} Biro Umum Setda Provinsi Papua
            </p>
        </motion.div>
    </div>
  );
};

const LoaderIcon = () => (
  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

export default Login;
