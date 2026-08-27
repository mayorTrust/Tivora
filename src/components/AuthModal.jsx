import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, User, Shield, CheckCircle2, ArrowRight, Sparkles, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo.jsx';

export default function AuthModal({
  isOpen,
  onClose,
  onOpenDashboard
}) {
  const { login, register, loginWithGoogle, quickDemoLogin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isLogin) {
        const profile = await login(email, password);
        onClose();
        if (onOpenDashboard) onOpenDashboard(profile?.role === 'admin' ? 'admin' : 'customer');
      } else {
        const profile = await register(email, password, name);
        onClose();
        if (onOpenDashboard) onOpenDashboard('customer');
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(err.message?.replace('Firebase: ', '') || 'Authentication failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      const profile = await loginWithGoogle();
      onClose();
      if (onOpenDashboard) onOpenDashboard(profile?.role === 'admin' ? 'admin' : 'customer');
    } catch (err) {
      console.error('Google sign-in error:', err);
      setError('Google sign-in was cancelled or encountered an error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (role) => {
    setError('');
    setSubmitting(true);
    try {
      await quickDemoLogin(role);
      onClose();
      if (onOpenDashboard) onOpenDashboard(role === 'admin' ? 'admin' : 'customer');
    } catch (err) {
      setError(err.message || 'Demo sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillAdminCredentials = () => {
    setEmail('admin@tivora.com');
    setPassword('Password123');
    setIsLogin(true);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/90 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-[#090D1A] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8"
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="p-2 rounded-full text-neutral/40 hover:text-white absolute top-4 right-4 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="flex justify-center mb-3">
              <BrandLogo size="md" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.3em] text-accent font-bold">
              VIP Membership & Atelier Portal
            </span>
            <h3 className="text-2xl font-light text-white mt-1">
              {isLogin ? 'Sign In to Lounge' : 'Create VIP Account'}
            </h3>
            <p className="text-xs text-neutral/40 mt-1">
              {isLogin ? 'Access your vehicle allocations, bespoke garage, and test drives' : 'Join our bespoke showroom network. New accounts receive customer access.'}
            </p>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Admin Credentials Quick Hint */}
          <div className="mb-4 p-3 bg-accent/5 border border-accent/20 rounded-2xl flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-accent flex-shrink-0" />
              <div>
                <span className="text-[11px] font-medium text-white block">Executive Admin Account:</span>
                <span className="text-[10px] text-neutral/40 font-mono">admin@tivora.com • Password123</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFillAdminCredentials}
              className="px-2.5 py-1 bg-accent/20 hover:bg-accent text-accent hover:text-black font-semibold text-[10px] rounded-lg transition-all"
            >
              Autofill
            </button>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl text-xs text-white font-medium flex items-center justify-center gap-3 transition-all mb-4 disabled:opacity-50"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="flex items-center gap-3 my-3">
            <div className="flex-1 h-[1px] bg-white/10" />
            <span className="text-[10px] uppercase tracking-widest text-neutral/40">or with password</span>
            <div className="flex-1 h-[1px] bg-white/10" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {!isLogin && (
              <div>
                <label className="block text-neutral/50 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="VIP Client Name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white outline-none focus:border-accent"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-neutral/50 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@tivora.com or client@luxury.com"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white outline-none focus:border-accent font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral/50 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white outline-none focus:border-accent font-mono text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-accent text-black font-bold uppercase tracking-wider rounded-xl hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)] disabled:opacity-50 mt-2"
            >
              {submitting ? 'Authenticating...' : isLogin ? 'Sign In' : 'Create Customer Account'}
            </button>
          </form>

          {/* Quick Instant Demo Logins */}
          <div className="mt-5 pt-4 border-t border-white/10 text-center">
            <span className="text-[10px] uppercase tracking-widest text-neutral/50 block mb-2">1-Click Instant Access</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('admin')}
                className="py-2.5 px-2 bg-accent/15 hover:bg-accent/25 border border-accent/40 rounded-xl text-xs text-accent font-bold flex flex-col items-center justify-center transition-all"
              >
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-accent" />
                  <span>Admin Portal</span>
                </div>
                <span className="text-[9px] text-neutral/40 font-mono mt-0.5">admin@tivora.com</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('customer')}
                className="py-2.5 px-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-white flex flex-col items-center justify-center transition-all"
              >
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-neutral/40" />
                  <span>Patron User</span>
                </div>
                <span className="text-[9px] text-neutral/40 font-mono mt-0.5">Julian Vance</span>
              </button>
            </div>
          </div>

          {/* Switch Login / Register */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setError('');
                setIsLogin(!isLogin);
              }}
              className="text-xs text-neutral/50 hover:text-white"
            >
              {isLogin ? "Need a new account? Register as Customer" : "Already have an account? Sign In"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
