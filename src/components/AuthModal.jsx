import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  Mail,
  AlertCircle,
  Loader2,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import {
  supabase,
  isSupabaseConfigured,
  PHONE_OTP_ENABLED,
  GOOGLE_LOGIN_ENABLED,
  getAuthErrorMessage,
} from '../lib/supabase';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const RESEND_COOLDOWN_SECONDS = 45;

const GoogleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

const AuthModal = () => {
  const isAuthOpen = useStore((state) => state.isAuthOpen);
  const setIsAuthOpen = useStore((state) => state.setIsAuthOpen);

  const [authMethod, setAuthMethod] = useState('email'); // email (Magic Link) | phone (feature-flagged)
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: enter email/phone, 2: link sent / verify SMS OTP
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleClose = () => {
    setIsAuthOpen(false);
    setErrorMessage('');
  };

  const resetToInput = () => {
    setStep(1);
    setOtp('');
    setErrorMessage('');
  };

  const handleSendEmailLink = async (e) => {
    e?.preventDefault();
    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      const msg = getAuthErrorMessage();
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      setEmail(normalizedEmail);
      setStep(2);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast.success('Login link sent! Check your email inbox (and Spam folder).');
    } catch (error) {
      const msg = getAuthErrorMessage(error);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSendPhoneOTP = async (e) => {
    e?.preventDefault();
    setErrorMessage('');

    if (!/^\d{10}$/.test(phone)) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      const msg = getAuthErrorMessage();
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: `+91${phone}`,
      });
      if (error) throw error;
      setStep(2);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast.success('OTP sent to your phone.');
    } catch (error) {
      const msg = getAuthErrorMessage(error);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPhoneOTP = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanOtp = otp.replace(/\D/g, '');
    if (cleanOtp.length < 6) {
      setErrorMessage('Please enter the 6-digit OTP code.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage(getAuthErrorMessage());
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: `+91${phone}`,
        token: cleanOtp,
        type: 'sms',
      });
      if (error) throw error;

      toast.success('Welcome! You are logged in.');
      setStep(1);
      setOtp('');
      setErrorMessage('');
      setIsAuthOpen(false);
    } catch (error) {
      const msg = getAuthErrorMessage(error);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    if (!isSupabaseConfigured || !supabase) {
      const msg = getAuthErrorMessage();
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (error) {
      const msg = getAuthErrorMessage(error);
      setErrorMessage(msg);
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[130] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50"
            onClick={handleClose}
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md relative z-10 overflow-hidden"
          >
            <div className="p-6">
              <button
                onClick={handleClose}
                aria-label="Close login modal"
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-2xl font-heading font-bold text-primary mb-2">
                {step === 1
                  ? 'Login or Sign up'
                  : authMethod === 'email'
                  ? 'Check Your Email'
                  : 'Verify OTP'}
              </h2>
              <p className="text-sm text-gray-500 mb-5">
                {step === 1
                  ? 'Access your saved cart, orders, and delivery addresses.'
                  : authMethod === 'email'
                  ? `We sent a sign-in link to ${email}`
                  : `Enter the 6-digit code sent to +91 ${phone}`}
              </p>

              {!isSupabaseConfigured && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                  <span>
                    Login is currently being configured. You can browse pickles and
                    order directly via WhatsApp in the meantime.
                  </span>
                </div>
              )}

              {errorMessage && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {step === 1 && (
                <>
                  {/* Google Sign-In (hidden behind VITE_ENABLE_GOOGLE_LOGIN until enabled in Supabase) */}
                  {GOOGLE_LOGIN_ENABLED && (
                    <>
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={googleLoading || loading}
                        className="w-full h-[46px] rounded-xl border border-gray-300 bg-white hover:bg-gray-50 active:scale-[0.99] transition-all text-gray-800 font-semibold text-sm flex items-center justify-center gap-2.5 disabled:opacity-60"
                      >
                        {googleLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <GoogleIcon />
                        )}
                        <span>Continue with Google</span>
                      </button>

                      <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px bg-gray-200" />
                        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                          or
                        </span>
                        <div className="flex-1 h-px bg-gray-200" />
                      </div>
                    </>
                  )}

                  {/* Show tab switcher only when Phone OTP feature flag is enabled */}
                  {PHONE_OTP_ENABLED && (
                    <div className="flex p-1 bg-gray-100 rounded-lg mb-5">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMethod('email');
                          setErrorMessage('');
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-colors ${
                          authMethod === 'email'
                            ? 'bg-white shadow text-primary'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <Mail className="w-4 h-4" /> Email
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMethod('phone');
                          setErrorMessage('');
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md transition-colors ${
                          authMethod === 'phone'
                            ? 'bg-white shadow text-primary'
                            : 'text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <Smartphone className="w-4 h-4" /> Phone
                      </button>
                    </div>
                  )}

                  {authMethod === 'email' ? (
                    <form onSubmit={handleSendEmailLink} className="space-y-4">
                      <div>
                        <label
                          htmlFor="auth-email"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            id="auth-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setErrorMessage('');
                            }}
                            className="block w-full rounded-xl border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none sm:text-sm p-3 pl-10 border"
                            placeholder="you@example.com"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={loading || !email.trim()}
                        className="w-full btn-primary text-sm py-3 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Sending Link...' : 'Send Login Link'}
                      </button>
                      <p className="text-xs text-gray-500 text-center">
                        No password needed — we'll email you a one-click sign-in
                        link. Phone number is collected at checkout.
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleSendPhoneOTP} className="space-y-4">
                      <div>
                        <label
                          htmlFor="auth-phone"
                          className="block text-sm font-medium text-gray-700 mb-1"
                        >
                          Mobile Number
                        </label>
                        <div className="flex">
                          <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                            +91
                          </span>
                          <input
                            id="auth-phone"
                            type="tel"
                            required
                            pattern="[0-9]{10}"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                              setErrorMessage('');
                            }}
                            className="flex-1 block w-full rounded-none rounded-r-xl border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none sm:text-sm p-3 border"
                            placeholder="Enter 10-digit number"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={loading || phone.length !== 10}
                        className="w-full btn-primary text-sm py-3 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Sending OTP...' : 'Get OTP'}
                      </button>
                    </form>
                  )}
                </>
              )}

              {step === 2 && authMethod === 'email' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto" />
                    <p className="text-sm font-semibold text-green-900">
                      Open your email and click the &ldquo;Sign in&rdquo; link
                    </p>
                    <p className="text-xs text-green-800/80">
                      You&apos;ll be signed in automatically when the link opens.
                      Don&apos;t see it? Check your Spam or Promotions folder.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full btn-primary text-sm py-3"
                  >
                    Done
                  </button>

                  <div className="flex items-center justify-between pt-1 text-sm">
                    <button
                      type="button"
                      onClick={resetToInput}
                      className="inline-flex items-center gap-1 text-gray-600 hover:text-primary font-medium"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Change email
                    </button>

                    <button
                      type="button"
                      disabled={cooldown > 0 || loading}
                      onClick={handleSendEmailLink}
                      className="text-primary font-medium hover:underline disabled:text-gray-400 disabled:no-underline"
                    >
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link'}
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && authMethod === 'phone' && (
                <form onSubmit={handleVerifyPhoneOTP} className="space-y-4">
                  <div>
                    <label
                      htmlFor="auth-otp"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Enter 6-digit OTP
                    </label>
                    <input
                      id="auth-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={8}
                      value={otp}
                      onChange={(e) => {
                        setOtp(e.target.value.replace(/\D/g, ''));
                        setErrorMessage('');
                      }}
                      className="block w-full rounded-xl border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none p-3 border text-center text-xl tracking-[0.45em] font-semibold"
                      placeholder="------"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || otp.length < 6}
                    className="w-full btn-primary text-sm py-3 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {loading ? 'Verifying...' : 'Verify & Login'}
                  </button>

                  <div className="flex items-center justify-between pt-2 text-sm">
                    <button
                      type="button"
                      onClick={resetToInput}
                      className="inline-flex items-center gap-1 text-gray-600 hover:text-primary font-medium"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Change number
                    </button>

                    <button
                      type="button"
                      disabled={cooldown > 0 || loading}
                      onClick={handleSendPhoneOTP}
                      className="text-primary font-medium hover:underline disabled:text-gray-400 disabled:no-underline"
                    >
                      {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
