import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawAnonKey &&
    rawUrl.startsWith('https://') &&
    !rawUrl.includes('placeholder') &&
    !rawUrl.includes('YOUR_PROJECT_REF') &&
    rawAnonKey !== 'placeholder_key' &&
    rawAnonKey !== 'YOUR_SUPABASE_PUBLIC_ANON_KEY'
);

export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_EMAIL || 'aryantripathi198@gmail.com'
).toLowerCase();

export const isAdminUser = (user) =>
  Boolean(user?.email && user.email.toLowerCase() === ADMIN_EMAIL);

/**
 * Phone OTP tab stays hidden until an SMS provider with India DLT is configured.
 * Set VITE_ENABLE_PHONE_OTP=true in env vars once ready.
 */
export const PHONE_OTP_ENABLED = import.meta.env.VITE_ENABLE_PHONE_OTP === 'true';

/**
 * Razorpay public Key ID only (never put RAZORPAY_KEY_SECRET in client code).
 */
export const RAZORPAY_KEY_ID = (import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim();

/**
 * Converts raw Supabase / fetch errors into clear user-facing messages.
 */
export const getAuthErrorMessage = (error) => {
  if (!isSupabaseConfigured) {
    return 'Login service is not configured yet. Please try again later or order via WhatsApp.';
  }

  const raw = String(error?.message || error || '').toLowerCase();
  const code = String(error?.code || '').toLowerCase();
  const status = error?.status;

  if (
    raw.includes('failed to fetch') ||
    raw.includes('networkerror') ||
    raw.includes('network request failed') ||
    raw.includes('load failed')
  ) {
    return 'Network error: could not reach the login server. Please check your internet connection and try again.';
  }

  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    status === 429 ||
    raw.includes('rate limit') ||
    raw.includes('too many') ||
    raw.includes('security purposes')
  ) {
    return 'Too many attempts. Please wait a minute before requesting another OTP.';
  }

  if (code === 'otp_expired' || raw.includes('expired')) {
    return 'This OTP has expired. Please request a new code.';
  }

  if (
    raw.includes('invalid') &&
    (raw.includes('otp') || raw.includes('token'))
  ) {
    return 'Wrong OTP code. Please check the 6-digit code in your email and try again.';
  }

  if (raw.includes('email address') && raw.includes('invalid')) {
    return 'Please enter a valid email address.';
  }

  if (raw.includes('provider is not enabled') || raw.includes('unsupported provider')) {
    return 'This sign-in method is not enabled yet. Please use Email OTP instead.';
  }

  if (raw.includes('user not found')) {
    return 'No account found for this email yet. Request an OTP to sign up automatically.';
  }

  return error?.message || 'Something went wrong. Please try again.';
};
