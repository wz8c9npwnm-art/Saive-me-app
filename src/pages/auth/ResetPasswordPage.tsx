import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { authService } from '../../services/auth/authService';
import { evaluatePassword, isStrongPassword } from '../../services/auth/validation';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface ResetPasswordPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ResetPasswordPage({ onNavigate }: ResetPasswordPageProps) {
  const { supabaseConfigured, session, clearPasswordRecovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const checks = evaluatePassword(password);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isStrongPassword(password)) {
      setError('Use at least 10 characters with uppercase, lowercase, and a number.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.updatePassword(password);
      if (!res.ok) {
        setError(res.error ?? 'Unable to update password.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      clearPasswordRecovery();
      setUpdated(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F9FC] py-14 lg:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Set a new password
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
            Choose a strong password that you do not reuse on other services.
          </p>

          {(!supabaseConfigured || !session) && (
            <div className="mt-5">
              <IntegrationNotice
                title={
                  !supabaseConfigured
                    ? 'Supabase Auth not configured'
                    : 'No active recovery session detected'
                }
                description={
                  !supabaseConfigured
                    ? 'Password updates require an active Supabase project connection.'
                    : 'Open the password recovery link sent to your email address to verify your identity before updating your password.'
                }
              />
            </div>
          )}

          {updated ? (
            <div className="mt-6 space-y-4">
              <p
                role="status"
                className="rounded-lg border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm text-[#17233A]"
              >
                Your password has been updated. You can now return to your account.
              </p>
              <Button onClick={() => onNavigate('/login')} className="w-full">
                Continue to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="reset-password"
                  className="block text-sm font-medium text-[#17233A]"
                >
                  New password
                </label>
                <input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="reset-confirm"
                  className="block text-sm font-medium text-[#17233A]"
                >
                  Confirm new password
                </label>
                <input
                  id="reset-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                />
              </div>

              <ul className="space-y-1 text-xs">
                {[
                  { ok: checks.minLength, label: 'At least 10 characters' },
                  { ok: checks.hasUppercase, label: 'One uppercase letter' },
                  { ok: checks.hasLowercase, label: 'One lowercase letter' },
                  { ok: checks.hasNumber, label: 'One number' },
                ].map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-1.5 ${
                      rule.ok ? 'text-[#185ADB] font-medium' : 'text-[#64748B]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting || !supabaseConfigured || !session}
                className="w-full"
              >
                {submitting ? 'Updating password…' : 'Update Password'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
