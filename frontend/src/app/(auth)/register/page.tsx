'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Lock, Eye, EyeOff, Shield, ArrowRight,
  Check, Fingerprint, Sparkles, Building2, ChevronRight
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

function getPasswordStrength(pw: string): { label: string; score: number; color: string; hint: string } {
  if (!pw) return { label: '', score: 0, color: 'transparent', hint: '' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Weak', score: 1, color: '#F43F5E', hint: 'Add uppercase, numbers & symbols' };
  if (score <= 2) return { label: 'Fair', score: 2, color: '#F59E0B', hint: 'Add more variety for better security' };
  if (score <= 3) return { label: 'Good', score: 3, color: '#06B6D4', hint: 'Almost there — try special characters' };
  return { label: 'Strong', score: 4, color: '#10B981', hint: 'Excellent password strength' };
}

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState<string | null>(null);
  const router = useRouter();
  const { register, isAuthenticated, loadSession } = useAuthStore();

  useEffect(() => { loadSession(); }, [loadSession]);
  useEffect(() => {
    if (isAuthenticated) router.push('/home');
  }, [isAuthenticated, router]);

  const strength = getPasswordStrength(formData.password);
  const passwordsMatch = formData.confirmPassword.length > 0 && formData.password === formData.confirmPassword;
  const passwordsMismatch = formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword;

  // Step validation
  const canProceedStep1 = formData.name.trim().length >= 2 && formData.email.includes('@') && formData.email.includes('.');
  const canProceedStep2 = formData.password.length >= 6 && passwordsMatch;

  const handleNext = () => {
    if (step === 1 && canProceedStep1) {
      setStep(2);
      setError('');
    } else if (step === 1) {
      setError('Please fill in your name and a valid email address.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreedTerms) {
      setError('Please agree to the Terms & Privacy Policy.');
      return;
    }
    setLoading(true);
    const success = await register(formData.name, formData.email, formData.password);
    setLoading(false);
    if (success) router.push('/home');
    else setError('Registration failed. This email may already be registered.');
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

  const stepLabels = ['Identity', 'Security'];

  return (
    <div className="w-full flex items-center justify-center min-h-screen p-4 sm:p-6">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[460px] relative"
      >
        {/* Ambient glow */}
        <div className="auth-ambient-glow" />

        {/* Card */}
        <div className="auth-card-v2 relative">
          {/* Rainbow top border */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl overflow-hidden z-20"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="auth-border-gradient" />
          </motion.div>

          {/* Corners */}
          <div className="auth-corner auth-corner-tl" />
          <div className="auth-corner auth-corner-tr" />
          <div className="auth-corner auth-corner-bl" />
          <div className="auth-corner auth-corner-br" />

          <div className="relative z-10 p-7 sm:p-9">
            {/* Header */}
            <motion.div variants={itemVariants} className="mb-6">
              <div className="flex items-center gap-3.5 mb-5">
                <div className="auth-logo-container">
                  <div className="auth-logo-ring" />
                  <div className="w-10 h-10 rounded-xl overflow-hidden relative z-10">
                    <img src="/images/hanulux-ai-logo.png" alt="HANULUX AI" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <span className="text-[15px] font-bold tracking-tight gradient-text block leading-tight">HANULUX AI</span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-medium">New Workspace</span>
                </div>
              </div>

              <h1 className="text-[26px] font-bold text-white tracking-tight leading-tight">
                Create your <span className="gradient-text">AI workspace</span>
              </h1>
              <p className="text-slate-400 text-[14px] mt-1.5">
                Build, analyze, and scale startups with multi-agent intelligence.
              </p>
            </motion.div>

            {/* Step Progress Bar */}
            <motion.div variants={itemVariants} className="mb-6">
              <div className="flex items-center gap-2">
                {stepLabels.map((label, i) => {
                  const stepNum = i + 1;
                  const isActive = step === stepNum;
                  const isCompleted = step > stepNum;
                  return (
                    <div key={label} className="flex items-center gap-2 flex-1">
                      <div className="flex items-center gap-2 flex-1">
                        <motion.div
                          className={`auth-step-dot ${isActive ? 'auth-step-active' : ''} ${isCompleted ? 'auth-step-completed' : ''}`}
                          animate={{
                            scale: isActive ? [1, 1.08, 1] : 1,
                          }}
                          transition={{ duration: 2, repeat: isActive ? Infinity : 0 }}
                        >
                          {isCompleted ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <span className="text-[10px] font-bold">{stepNum}</span>
                          )}
                        </motion.div>
                        <span className={`text-[11px] font-semibold uppercase tracking-wider ${isActive ? 'text-violet-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600'}`}>
                          {label}
                        </span>
                      </div>
                      {i < stepLabels.length - 1 && (
                        <div className="flex-1 h-[2px] rounded-full overflow-hidden bg-slate-800/50">
                          <motion.div
                            className="h-full rounded-full"
                            style={{ background: 'linear-gradient(90deg, #8B5CF6, #06B6D4)' }}
                            animate={{ width: isCompleted ? '100%' : '0%' }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* Error */}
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
            </AnimatePresence>

            {/* Form Steps */}
            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    {/* Full Name */}
                    <motion.div variants={itemVariants}>
                      <label className="auth-label-v2">Full name</label>
                      <div className={`auth-input-wrapper-v2 ${focused === 'name' ? 'auth-input-focused-v2' : ''}`}>
                        <User className={`auth-input-icon-v2 ${focused === 'name' ? 'auth-icon-active' : ''}`} />
                        <input
                          id="register-name"
                          type="text"
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          onFocus={() => setFocused('name')}
                          onBlur={() => setFocused(null)}
                          placeholder="Your full name"
                          className="auth-input-v2"
                          required
                          autoFocus
                        />
                        {formData.name.length >= 2 && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 z-10"
                          >
                            <Check className="w-4 h-4" />
                          </motion.div>
                        )}
                      </div>
                    </motion.div>

                    {/* Email */}
                    <motion.div variants={itemVariants}>
                      <label className="auth-label-v2">Email address</label>
                      <div className={`auth-input-wrapper-v2 ${focused === 'email' ? 'auth-input-focused-v2' : ''}`}>
                        <Mail className={`auth-input-icon-v2 ${focused === 'email' ? 'auth-icon-active' : ''}`} />
                        <input
                          id="register-email"
                          type="email"
                          value={formData.email}
                          onChange={e => setFormData({ ...formData, email: e.target.value })}
                          onFocus={() => setFocused('email')}
                          onBlur={() => setFocused(null)}
                          placeholder="you@company.com"
                          className="auth-input-v2"
                          required
                        />
                        {formData.email.includes('@') && formData.email.includes('.') && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 z-10"
                          >
                            <Check className="w-4 h-4" />
                          </motion.div>
                        )}
                      </div>
                    </motion.div>

                    {/* Continue */}
                    <motion.button
                      type="button"
                      onClick={handleNext}
                      disabled={!canProceedStep1}
                      whileHover={canProceedStep1 ? { scale: 1.01 } : undefined}
                      whileTap={canProceedStep1 ? { scale: 0.99 } : undefined}
                      className="auth-btn-primary-v2"
                      id="register-next"
                    >
                      <span className="auth-btn-shimmer" />
                      <span className="relative flex items-center justify-center gap-2">
                        Continue to Security
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </motion.button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-4"
                  >
                    {/* Security badge for step 2 */}
                    <div className="auth-security-badge mb-2">
                      <Fingerprint className="w-3.5 h-3.5" />
                      <span>Setting up account security</span>
                      <div className="auth-security-dot" />
                    </div>

                    {/* Password */}
                    <div>
                      <label className="auth-label-v2">Create password</label>
                      <div className={`auth-input-wrapper-v2 ${focused === 'password' ? 'auth-input-focused-v2' : ''}`}>
                        <Lock className={`auth-input-icon-v2 ${focused === 'password' ? 'auth-icon-active' : ''}`} />
                        <input
                          id="register-password"
                          type={showPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={e => setFormData({ ...formData, password: e.target.value })}
                          onFocus={() => setFocused('password')}
                          onBlur={() => setFocused(null)}
                          placeholder="Min. 6 characters"
                          className="auth-input-v2 pr-10"
                          required
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors z-10"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Strength indicator */}
                      <AnimatePresence>
                        {formData.password && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-2.5"
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">Security Level</span>
                              <span className="text-[10px] font-bold" style={{ color: strength.color }}>{strength.label}</span>
                            </div>
                            <div className="flex gap-1 mb-1.5">
                              {[1, 2, 3, 4].map(i => (
                                <motion.div
                                  key={i}
                                  className="h-[3px] rounded-full flex-1"
                                  style={{ background: i <= strength.score ? strength.color : 'rgba(255,255,255,0.06)' }}
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{ duration: 0.3, delay: i * 0.05 }}
                                />
                              ))}
                            </div>
                            <p className="text-[10px] text-slate-500">{strength.hint}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="auth-label-v2">Confirm password</label>
                      <div className={`auth-input-wrapper-v2 ${focused === 'confirm' ? 'auth-input-focused-v2' : ''} ${passwordsMatch ? 'auth-input-success-v2' : ''} ${passwordsMismatch ? 'auth-input-error-v2' : ''}`}>
                        <Lock className={`auth-input-icon-v2 ${focused === 'confirm' ? 'auth-icon-active' : ''} ${passwordsMatch ? 'text-emerald-400' : ''}`} />
                        <input
                          id="register-confirm"
                          type={showConfirm ? 'text' : 'password'}
                          value={formData.confirmPassword}
                          onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                          onFocus={() => setFocused('confirm')}
                          onBlur={() => setFocused(null)}
                          placeholder="Repeat your password"
                          className="auth-input-v2 pr-10"
                          required
                        />
                        {passwordsMatch ? (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-400 z-10"
                          >
                            <Check className="w-4 h-4" />
                          </motion.div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors z-10"
                          >
                            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                      <AnimatePresence>
                        {passwordsMismatch && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-[11px] text-rose-400 mt-1.5 ml-1 flex items-center gap-1"
                          >
                            <Shield className="w-3 h-3" />
                            Passwords don&apos;t match
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Terms */}
                    <div className="pt-1">
                      <label className="auth-checkbox-label-v2 items-start" id="terms-checkbox">
                        <div className="auth-toggle mt-0.5">
                          <input
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={(e) => setAgreedTerms(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="auth-toggle-track peer-checked:bg-violet-600">
                            <motion.div
                              className="auth-toggle-thumb"
                              animate={{ x: agreedTerms ? 14 : 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            />
                          </div>
                        </div>
                        <span className="text-[12px] text-slate-400 leading-relaxed">
                          I agree to the{' '}
                          <span className="text-violet-400 cursor-pointer hover:text-violet-300 transition-colors">Terms of Service</span>
                          {' '}and{' '}
                          <span className="text-violet-400 cursor-pointer hover:text-violet-300 transition-colors">Privacy Policy</span>
                        </span>
                      </label>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => { setStep(1); setError(''); }}
                        className="auth-btn-outline-v2"
                        style={{ width: 'auto', paddingLeft: '1.25rem', paddingRight: '1.25rem' }}
                      >
                        Back
                      </button>
                      <motion.button
                        type="submit"
                        disabled={loading || !agreedTerms || !canProceedStep2}
                        whileHover={loading ? undefined : { scale: 1.01 }}
                        whileTap={loading ? undefined : { scale: 0.99 }}
                        className="auth-btn-primary-v2 flex-1"
                        id="register-submit"
                      >
                        <span className="auth-btn-shimmer" />
                        <span className="relative flex items-center justify-center gap-2">
                          {loading ? (
                            <span className="auth-spinner" />
                          ) : (
                            <Sparkles className="w-4 h-4" />
                          )}
                          {loading ? 'Creating Workspace...' : 'Create Workspace'}
                        </span>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>

            {/* Social — only on step 1 */}
            {step === 1 && (
              <>
                <div className="auth-divider-v2">
                  <div className="auth-divider-line-v2" />
                  <span className="auth-divider-text-v2">or sign up with</span>
                  <div className="auth-divider-line-v2" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    className="auth-social-btn-v2"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    id="google-register"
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
                    id="github-register"
                  >
                    <svg width="16" height="16" viewBox="0 0 18 18" fill="currentColor">
                      <path fillRule="evenodd" clipRule="evenodd" d="M9 0C4.03 0 0 4.03 0 9c0 3.977 2.579 7.35 6.154 8.542.45.083.615-.195.615-.433 0-.213-.008-.78-.012-1.53-2.504.544-3.032-1.207-3.032-1.207-.41-1.04-1-1.317-1-1.317-.816-.558.062-.547.062-.547.903.063 1.378.927 1.378.927.803 1.375 2.107.978 2.62.748.081-.582.314-.978.571-1.203-1.999-.227-4.102-1-4.102-4.448 0-.983.351-1.786.927-2.416-.093-.228-.402-1.143.088-2.382 0 0 .756-.242 2.475.923A8.631 8.631 0 019 4.355c.765.004 1.535.103 2.254.303 1.718-1.165 2.473-.923 2.473-.923.491 1.24.182 2.154.089 2.382.577.63.926 1.433.926 2.416 0 3.457-2.105 4.218-4.11 4.44.323.278.611.828.611 1.668 0 1.204-.011 2.175-.011 2.471 0 .24.163.52.619.432C15.424 16.347 18 12.974 18 9c0-4.97-4.03-9-9-9z" />
                    </svg>
                    GitHub
                  </motion.button>
                </div>
              </>
            )}

            {/* Footer */}
            <motion.div variants={itemVariants} className="mt-7 text-center">
              <p className="text-[13px] text-slate-500">
                Already have an account?{' '}
                <Link href="/login" className="text-violet-400 hover:text-violet-300 font-semibold transition-colors group inline-flex items-center gap-1">
                  Sign in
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
