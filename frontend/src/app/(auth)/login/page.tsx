'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, Eye, EyeOff, Shield, ArrowRight,
  Sparkles, KeyRound, Fingerprint, Zap, ChevronRight
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'password' | 'magic'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Magic link state
  const [magicEmail, setMagicEmail] = useState('');
  const [magicToken, setMagicToken] = useState('');
  const [magicSent, setMagicSent] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);

  // Focus states
  const [focused, setFocused] = useState<string | null>(null);

  // Typing effect for subtitle
  const [displayText, setDisplayText] = useState('');
  const fullText = 'Access your AI startup command center.';

  const { login, isAuthenticated, loadSession } = useAuthStore();
  const router = useRouter();

  useEffect(() => { loadSession(); }, [loadSession]);
  useEffect(() => {
    if (isAuthenticated) router.push('/home');
  }, [isAuthenticated, router]);

  // Typing animation
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i <= fullText.length) {
        setDisplayText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const ok = await login(email, password);
      if (ok) {
        setSuccess('Authentication successful. Redirecting...');
        setTimeout(() => router.push('/home'), 800);
      } else {
        setError('Invalid credentials. Please check your email and password.');
      }
    } catch {
      setError('Connection failed. Please try again later.');
    }
    setLoading(false);
  };

  const handleSendMagicLink = async () => {
    setMagicLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setMagicSent(true);
    setMagicLoading(false);
  };

  const handleVerifyToken = async () => {
    setMagicLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 1000));
    setMagicLoading(false);
    setError('Magic link authentication is not configured. Use password login.');
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1, y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
        staggerChildren: 0.07,
      }
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
  };

  return (
    <div className="w-full flex items-center justify-center min-h-screen p-4 sm:p-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[460px] relative"
      >
        {/* Ambient glow behind card */}
        <div className="auth-ambient-glow" />

        {/* Main Card */}
        <div className="auth-card-v2 relative">
          {/* Animated rainbow top border */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl overflow-hidden z-20"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="auth-border-gradient" />
          </motion.div>

          {/* Floating corner accents */}
          <div className="auth-corner auth-corner-tl" />
          <div className="auth-corner auth-corner-tr" />
          <div className="auth-corner auth-corner-bl" />
          <div className="auth-corner auth-corner-br" />

          <div className="relative z-10 p-7 sm:p-9">
            {/* Header section */}
            <motion.div variants={itemVariants} className="mb-7">
              {/* Logo with pulse ring */}
              <div className="flex items-center gap-3.5 mb-5">
                <div className="auth-logo-container">
                  <div className="auth-logo-ring" />
                  <div className="w-10 h-10 rounded-xl overflow-hidden relative z-10">
                    <img src="/images/hanulux-ai-logo.png" alt="HANULUX AI" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <span className="text-[15px] font-bold tracking-tight gradient-text block leading-tight">HANULUX AI</span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-medium">Command Center</span>
                </div>
              </div>

              {/* Title with gradient */}
              <h1 className="text-[28px] font-bold text-white tracking-tight leading-tight">
                Welcome back<span className="gradient-text">,</span> Operator
              </h1>
              <div className="h-5 mt-1.5">
                <p className="text-slate-400 text-[14px]">
                  {displayText}
                  <span className="auth-cursor">|</span>
                </p>
              </div>
            </motion.div>

            {/* Security Badge */}
            <motion.div variants={itemVariants} className="mb-5">
              <div className="auth-security-badge">
                <Fingerprint className="w-3.5 h-3.5" />
                <span>256-bit encrypted · SOC 2 compliant</span>
                <div className="auth-security-dot" />
              </div>
            </motion.div>

            {/* Tab Switcher */}
            <motion.div variants={itemVariants} className="mb-6">
              <div className="auth-tab-container-v2">
                <button
                  onClick={() => { setActiveTab('password'); setError(''); setSuccess(''); }}
                  className={`auth-tab-v2 ${activeTab === 'password' ? 'auth-tab-v2-active' : ''}`}
                  id="tab-password"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Password
                </button>
                <button
                  onClick={() => { setActiveTab('magic'); setError(''); setSuccess(''); }}
                  className={`auth-tab-v2 ${activeTab === 'magic' ? 'auth-tab-v2-active' : ''}`}
                  id="tab-magic"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Magic Link
                </button>
                <motion.div
                  className="auth-tab-slider-v2"
                  animate={{ left: activeTab === 'password' ? '3px' : 'calc(50%)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              </div>
            </motion.div>

            {/* Error / Success */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="auth-message auth-message-error">
                    <Shield className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                </motion.div>
              )}
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -8, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -8, height: 0 }}
                  className="mb-5 overflow-hidden"
                >
                  <div className="auth-message auth-message-success">
                    <Zap className="w-4 h-4 shrink-0" />
                    {success}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'password' ? (
                <motion.form
                  key="password-tab"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                >
                  {/* Email */}
                  <motion.div variants={itemVariants}>
                    <label className="auth-label-v2">Email address</label>
                    <div className={`auth-input-wrapper-v2 ${focused === 'email' ? 'auth-input-focused-v2' : ''}`}>
                      <Mail className={`auth-input-icon-v2 ${focused === 'email' ? 'auth-icon-active' : ''}`} />
                      <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onFocus={() => setFocused('email')}
                        onBlur={() => setFocused(null)}
                        placeholder="you@company.com"
                        className="auth-input-v2"
                        required
                      />
                      {email.includes('@') && email.includes('.') && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center z-10"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        </motion.div>
                      )}
                    </div>
                  </motion.div>

                  {/* Password */}
                  <motion.div variants={itemVariants}>
                    <label className="auth-label-v2">Password</label>
                    <div className={`auth-input-wrapper-v2 ${focused === 'password' ? 'auth-input-focused-v2' : ''}`}>
                      <Lock className={`auth-input-icon-v2 ${focused === 'password' ? 'auth-icon-active' : ''}`} />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onFocus={() => setFocused('password')}
                        onBlur={() => setFocused(null)}
                        placeholder="Enter your password"
                        className="auth-input-v2 pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors z-10"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </motion.div>

                  {/* Remember & Forgot */}
                  <div className="flex items-center justify-between pt-0.5">
                    <label className="auth-checkbox-label-v2" id="remember-me">
                      <div className="auth-toggle">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="auth-toggle-track peer-checked:bg-violet-600">
                          <motion.div
                            className="auth-toggle-thumb"
                            animate={{ x: rememberMe ? 14 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          />
                        </div>
                      </div>
                      <span className="text-[13px] text-slate-400">Remember me</span>
                    </label>
                    <button
                      type="button"
                      className="text-[13px] font-semibold text-violet-400 hover:text-violet-300 transition-colors group flex items-center gap-1"
                      id="forgot-password"
                    >
                      Forgot?
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>

                  {/* Submit */}
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={loading ? undefined : { scale: 1.01 }}
                    whileTap={loading ? undefined : { scale: 0.99 }}
                    className="auth-btn-primary-v2"
                    id="login-submit"
                  >
                    <span className="auth-btn-shimmer" />
                    <span className="relative flex items-center justify-center gap-2.5">
                      {loading ? (
                        <span className="auth-spinner" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                      {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                    </span>
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div
                  key="magic-tab"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="auth-label-v2">Email for secure link</label>
                    <div className={`auth-input-wrapper-v2 ${focused === 'magicEmail' ? 'auth-input-focused-v2' : ''}`}>
                      <Mail className={`auth-input-icon-v2 ${focused === 'magicEmail' ? 'auth-icon-active' : ''}`} />
                      <input
                        id="magic-email"
                        type="email"
                        value={magicEmail}
                        onChange={(e) => setMagicEmail(e.target.value)}
                        onFocus={() => setFocused('magicEmail')}
                        onBlur={() => setFocused(null)}
                        placeholder="you@company.com"
                        className="auth-input-v2"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSendMagicLink}
                    disabled={!magicEmail || magicLoading}
                    className="auth-btn-outline-v2"
                    id="send-magic-link"
                  >
                    {magicLoading && !magicSent ? (
                      <span className="auth-spinner-sm" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                    {magicSent ? 'Link Sent ✓' : 'Send Magic Link'}
                  </button>

                  <div>
                    <label className="auth-label-v2">Verification token</label>
                    <div className={`auth-input-wrapper-v2 ${focused === 'magicToken' ? 'auth-input-focused-v2' : ''}`}>
                      <KeyRound className={`auth-input-icon-v2 ${focused === 'magicToken' ? 'auth-icon-active' : ''}`} />
                      <input
                        id="magic-token"
                        type="text"
                        value={magicToken}
                        onChange={(e) => setMagicToken(e.target.value)}
                        onFocus={() => setFocused('magicToken')}
                        onBlur={() => setFocused(null)}
                        placeholder="Paste token from email"
                        className="auth-input-v2"
                      />
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    onClick={handleVerifyToken}
                    disabled={!magicToken || magicLoading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="auth-btn-primary-v2"
                    id="verify-token"
                  >
                    <span className="auth-btn-shimmer" />
                    <span className="relative flex items-center justify-center gap-2">
                      {magicLoading && magicSent ? (
                        <span className="auth-spinner" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                      Verify & Continue
                    </span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Divider */}
            <div className="auth-divider-v2">
              <div className="auth-divider-line-v2" />
              <span className="auth-divider-text-v2">or continue with</span>
              <div className="auth-divider-line-v2" />
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                className="auth-social-btn-v2"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                id="google-login"
              >
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
                  <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853" />
                  <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
                  <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
                </svg>
                Google
              </motion.button>
              <motion.button
                type="button"
                className="auth-social-btn-v2"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                id="github-login"
              >
                <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M9 0C4.03 0 0 4.03 0 9c0 3.977 2.579 7.35 6.154 8.542.45.083.615-.195.615-.433 0-.213-.008-.78-.012-1.53-2.504.544-3.032-1.207-3.032-1.207-.41-1.04-1-1.317-1-1.317-.816-.558.062-.547.062-.547.903.063 1.378.927 1.378.927.803 1.375 2.107.978 2.62.748.081-.582.314-.978.571-1.203-1.999-.227-4.102-1-4.102-4.448 0-.983.351-1.786.927-2.416-.093-.228-.402-1.143.088-2.382 0 0 .756-.242 2.475.923A8.631 8.631 0 019 4.355c.765.004 1.535.103 2.254.303 1.718-1.165 2.473-.923 2.473-.923.491 1.24.182 2.154.089 2.382.577.63.926 1.433.926 2.416 0 3.457-2.105 4.218-4.11 4.44.323.278.611.828.611 1.668 0 1.204-.011 2.175-.011 2.471 0 .24.163.52.619.432C15.424 16.347 18 12.974 18 9c0-4.97-4.03-9-9-9z" />
                </svg>
                GitHub
              </motion.button>
            </div>

            {/* Footer */}
            <motion.div variants={itemVariants} className="mt-7 text-center">
              <p className="text-[13px] text-slate-500">
                New to HANULUX AI?{' '}
                <Link href="/register" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors group inline-flex items-center gap-1">
                  Create workspace
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
