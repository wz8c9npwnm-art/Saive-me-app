import { useState, type ReactNode } from 'react';
import { Lock, MailCheck, ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { authService } from '../../services/auth/authService';
import { ROLE_LABELS, type UserRole } from '../../types/domain';
import type { AppRoute } from '../../app/routes';
import { Button } from '../shared/Button';
import { IntegrationNotice } from '../shared/IntegrationNotice';

interface ProtectedRouteProps {
  allowedRoles: ReadonlyArray<UserRole>;
  portalLabel: string;
  onNavigate: (route: AppRoute) => void;
  children: ReactNode;
}

/**
 * Route guard enforcing authentication, email verification, and backend-verified role access.
 * Important: Client-side route guards improve UX only. All database mutations and reads
 * are authoritatively enforced by Supabase PostgreSQL Row Level Security (schema.sql).
 */
export function ProtectedRoute({
  allowedRoles,
  portalLabel,
  onNavigate,
  children,
}: ProtectedRouteProps) {
  const {
    supabaseConfigured,
    loading,
    user,
    profile,
    role,
    emailVerified,
    signOut,
  } = useAuth();

  const [previewShell, setPreviewShell] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  // Case 1: Supabase backend is not yet configured in environment variables
  if (!supabaseConfigured) {
    if (previewShell) {
      return (
        <div>
          <div className="border-b border-[#E2E8F0] bg-[#EAF2FF] px-4 py-2.5 text-xs text-[#17233A]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <span>
                Unauthenticated UI preview &middot; Supabase is not connected; live access checks require backend configuration.
              </span>
              <button
                type="button"
                onClick={() => setPreviewShell(false)}
                className="font-semibold text-[#185ADB] hover:underline"
              >
                Exit preview
              </button>
            </div>
          </div>
          {children}
        </div>
      );
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#17233A]">
            {portalLabel} requires authentication
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            This route is protected for authenticated accounts with verified roles ({allowedRoles.map((r) => ROLE_LABELS[r]).join(', ')}). Permissions are enforced on the backend via Supabase Row Level Security.
          </p>

          <div className="mt-5">
            <IntegrationNotice
              title="Supabase environment variables not detected"
              description="Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and apply src/services/supabase/schema.sql to activate live sign-in and route protection."
            />
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => onNavigate('/login')} className="flex-1">
              Go to Login
            </Button>
            <Button
              variant="secondary"
              onClick={() => onNavigate('/register')}
              className="flex-1"
            >
              Student Registration
            </Button>
          </div>

          <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-center">
            <button
              type="button"
              onClick={() => setPreviewShell(true)}
              className="text-xs font-medium text-[#4B5B73] hover:text-[#17233A] underline underline-offset-4"
            >
              Inspect unauthenticated UI blueprint shell
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Checking active session
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-[#CBD5E1] border-t-[#185ADB]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[#4B5B73]">
            Verifying your session&hellip;
          </p>
        </div>
      </div>
    );
  }

  // Case 3: Not signed in
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#17233A]">Sign in required</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            Please log in with your verified account to access the {portalLabel}.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Button onClick={() => onNavigate('/login')} className="w-full">
              Login
            </Button>
            <Button
              variant="secondary"
              onClick={() => onNavigate('/register')}
              className="w-full"
            >
              Student Registration
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Case 4: Signed in, email not yet verified
  if (!emailVerified) {
    const handleResend = async () => {
      if (!user.email) return;
      setResending(true);
      setResendMessage(null);
      try {
        const res = await authService.resendVerificationEmail(user.email);
        setResendMessage(
          res.ok
            ? 'A new verification link has been sent to your email address.'
            : res.error ?? 'Unable to resend verification email.'
        );
      } finally {
        setResending(false);
      }
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
            <MailCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#17233A]">
            Verify your email address
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            We need to confirm <span className="font-medium text-[#17233A]">{user.email}</span> before unlocking the {portalLabel}. Check your inbox for the verification link.
          </p>

          {resendMessage && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3 text-xs text-[#17233A]"
            >
              {resendMessage}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <Button onClick={handleResend} disabled={resending} className="w-full">
              {resending ? 'Sending link…' : 'Resend Verification Email'}
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
              className="w-full"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Case 5: Authenticated & verified, waiting or missing backend role
  if (!profile || !role || !allowedRoles.includes(role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#FFF5F5] text-[#E53945]">
            <ShieldOff className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-[#17233A]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            Your account does not have the required backend role to open the {portalLabel}.
            {role ? ` Current role: ${ROLE_LABELS[role]}.` : ' Role record not yet loaded.'}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            {role === 'student' && (
              <Button onClick={() => onNavigate('/student')} className="w-full">
                Return to Student Portal
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
              className="w-full"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
