import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { authService } from '../../services/auth/authService';
import { isValidEmail } from '../../services/auth/validation';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface ForgotPasswordPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const supabaseReady = authService.isReady();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.requestPasswordRecovery(email);
      if (!res.ok) {
        setError(res.error ?? 'Unable to request password recovery.');
        return;
      }
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F9FC] py-14 lg:py-20">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-8">
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5B73] hover:text-[#17233A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Login
          </button>

          <h1 className="mt-5 text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Recover your password
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
            Enter your account email address. If an account exists, Supabase Auth will send a time-limited password reset link.
          </p>

          {!supabaseReady && (
            <div className="mt-5">
              <IntegrationNotice
                title="Supabase Auth not configured"
                description="Recovery emails require VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
              />
            </div>
          )}

          {submitted ? (
            <p
              role="status"
              className="mt-6 rounded-lg border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm leading-relaxed text-[#17233A]"
            >
              If an account is associated with that email address, a password recovery link has been sent. Please check your inbox and spam folder.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-medium text-[#17233A]"
                >
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu.ng"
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

              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Sending link…' : 'Send Recovery Link'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
