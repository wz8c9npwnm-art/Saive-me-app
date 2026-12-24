import { useState, type FormEvent } from 'react';
import type { AppRoute } from '../../app/routes';
import { authService } from '../../services/auth/authService';
import { isValidEmail } from '../../services/auth/validation';
import { useAuth } from '../../contexts/AuthContext';
import { ADMIN_PORTAL_ROLES } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface LoginPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function LoginPage({ onNavigate }: LoginPageProps) {
  const { supabaseConfigured, refreshProfile } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('verified') === '1'
      ? 'Email verification confirmed. You can now sign in to your account.'
      : null;
  });
  const [showResend, setShowResend] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMessage(null);
    setShowResend(false);

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.signIn({ email, password });
      if (!res.ok || !res.data) {
        const msg = res.error ?? 'Unable to log in.';
        setError(msg);
        if (msg.toLowerCase().includes('not been verified')) {
          setShowResend(true);
        }
        return;
      }

      // Clear password from state immediately.
      setPassword('');

      if (!res.data.emailVerified) {
        setShowResend(true);
        setError('Please verify your email address before accessing your portal.');
        return;
      }

      await refreshProfile();

      // UX routing only — database RLS independently enforces every role permission.
      const role = res.data.profile?.role;
      if (role && ADMIN_PORTAL_ROLES.includes(role)) {
        onNavigate('/admin');
      } else {
        onNavigate('/student');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!isValidEmail(email)) {
      setError('Enter your registered email address first.');
      return;
    }
    setResending(true);
    setInfoMessage(null);
    try {
      const res = await authService.resendVerificationEmail(email);
      if (res.ok) {
        setInfoMessage('Verification email sent. Check your inbox and spam folder.');
        setError(null);
      } else {
        setError(res.error ?? 'Unable to resend verification email.');
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-[#F7F9FC] py-14 lg:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
          <p className="text-sm font-medium text-[#185ADB]">Account Access</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Login to sAIve me
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5B73]">
            Sign in with your verified email address. Access permissions are verified on the backend.
          </p>

          {!supabaseConfigured && (
            <div className="mt-5">
              <IntegrationNotice
                title="Supabase Auth not configured"
                description="Live login activates once VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured. No mock session is created."
              />
            </div>
          )}

          {infoMessage && (
            <p
              role="status"
              className="mt-5 rounded-lg border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm text-[#17233A]"
            >
              {infoMessage}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#17233A]"
              >
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu.ng"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#17233A]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('/forgot-password')}
                  className="text-xs font-medium text-[#185ADB] hover:text-[#1348B5]"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
              >
                {error}
              </p>
            )}

            {showResend && (
              <Button
                type="button"
                variant="secondary"
                disabled={resending}
                onClick={handleResend}
                className="w-full"
              >
                {resending ? 'Sending verification link…' : 'Resend Verification Email'}
              </Button>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? 'Signing in…' : 'Login'}
            </Button>
          </form>

          <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-center text-sm text-[#4B5B73]">
            New student?{' '}
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="font-medium text-[#185ADB] hover:text-[#1348B5] underline underline-offset-4"
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
