import { useState, type FormEvent } from 'react';
import { Check, MailCheck } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { authService } from '../../services/auth/authService';
import {
  evaluatePassword,
  validateStudentRegistration,
  type StudentRegistrationFormValues,
  type ValidationErrors,
} from '../../services/auth/validation';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface RegisterPageProps {
  onNavigate: (route: AppRoute) => void;
}

const INITIAL_VALUES: StudentRegistrationFormValues = {
  fullName: '',
  email: '',
  phoneNumber: '',
  university: '',
  department: '',
  studentIdNumber: '',
  password: '',
  confirmPassword: '',
  emergencyContactName: '',
  emergencyContactRelationship: '',
  emergencyContactPhone: '',
  acceptedTerms: false,
  locationSharingConsent: false,
};

export function RegisterPage({ onNavigate }: RegisterPageProps) {
  const [values, setValues] = useState<StudentRegistrationFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ValidationErrors<StudentRegistrationFormValues>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(true);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const supabaseReady = authService.isReady();
  const passwordChecks = evaluatePassword(values.password);

  const setField = <K extends keyof StudentRegistrationFormValues>(
    field: K,
    value: StudentRegistrationFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors = validateStudentRegistration(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.registerStudent({
        fullName: values.fullName,
        email: values.email,
        phoneNumber: values.phoneNumber,
        university: values.university,
        department: values.department,
        studentIdNumber: values.studentIdNumber,
        password: values.password,
        emergencyContactName: values.emergencyContactName,
        emergencyContactRelationship: values.emergencyContactRelationship,
        emergencyContactPhone: values.emergencyContactPhone,
        acceptedTerms: values.acceptedTerms,
        locationSharingConsent: values.locationSharingConsent,
      });

      if (!res.ok || !res.data) {
        setSubmitError(
          res.error ?? 'Unable to complete registration. Please check your details.'
        );
        return;
      }

      // Immediately clear password fields from memory after submission.
      setValues((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setRegisteredEmail(res.data.email);
      setNeedsVerification(res.data.needsEmailVerification);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!registeredEmail) return;
    setResending(true);
    setResendStatus(null);
    try {
      const res = await authService.resendVerificationEmail(registeredEmail);
      setResendStatus(
        res.ok
          ? 'Verification email sent. Check your inbox and spam folder.'
          : res.error ?? 'Unable to resend verification email.'
      );
    } finally {
      setResending(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="bg-[#F7F9FC] py-16 lg:py-20">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <MailCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-[#17233A]">
              {needsVerification ? 'Verify your email address' : 'Account created'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              {needsVerification
                ? `We have sent a verification link to ${registeredEmail}. Open the link to verify your account before logging in.`
                : `Your student account for ${registeredEmail} is ready. You can now sign in.`}
            </p>

            {resendStatus && (
              <p
                role="status"
                className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3 text-xs text-[#17233A]"
              >
                {resendStatus}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button onClick={() => onNavigate('/login')} className="flex-1">
                Go to Login
              </Button>
              {needsVerification && (
                <Button
                  variant="secondary"
                  disabled={resending}
                  onClick={handleResendVerification}
                  className="flex-1"
                >
                  {resending ? 'Sending…' : 'Resend Link'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F7F9FC] py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 sm:p-9">
          <div>
            <p className="text-sm font-medium text-[#185ADB]">Student Onboarding</p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#17233A] sm:text-3xl">
              Create your student account
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              Register with your campus details and an emergency contact. Passwords are processed exclusively by Supabase Authentication and never stored in plaintext. All new accounts receive the Student role by default on the backend.
            </p>
          </div>

          {!supabaseReady && (
            <div className="mt-5">
              <IntegrationNotice
                title="Supabase Authentication is not connected yet"
                description="All client-side validations run below. To create real accounts and send verification emails, configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and apply src/services/supabase/schema.sql."
              />
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-8">
            {/* Section 1: Student Details */}
            <fieldset className="space-y-4">
              <legend className="text-sm font-semibold text-[#17233A]">
                1. Personal details
              </legend>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-fullname" className="block text-sm font-medium text-[#17233A]">
                    Full name
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    autoComplete="name"
                    value={values.fullName}
                    onChange={(e) => setField('fullName', e.target.value)}
                    placeholder="First and last name"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-sm font-medium text-[#17233A]">
                    Email address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => setField('email', e.target.value)}
                    placeholder="name@university.edu.ng"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-sm font-medium text-[#17233A]">
                    Phone number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phoneNumber}
                    onChange={(e) => setField('phoneNumber', e.target.value)}
                    placeholder="+2348012345678"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.phoneNumber && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.phoneNumber}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Section 2: Institution Details */}
            <fieldset className="space-y-4 border-t border-[#E2E8F0] pt-6">
              <legend className="text-sm font-semibold text-[#17233A]">
                2. Academic affiliation
              </legend>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-university" className="block text-sm font-medium text-[#17233A]">
                    University / tertiary institution
                  </label>
                  <input
                    id="reg-university"
                    type="text"
                    value={values.university}
                    onChange={(e) => setField('university', e.target.value)}
                    placeholder="Enter your institution name"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.university && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.university}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-department" className="block text-sm font-medium text-[#17233A]">
                    Department
                  </label>
                  <input
                    id="reg-department"
                    type="text"
                    value={values.department}
                    onChange={(e) => setField('department', e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.department && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.department}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-studentid" className="block text-sm font-medium text-[#17233A]">
                    Student ID / matric number{' '}
                    <span className="font-normal text-[#64748B]">(optional)</span>
                  </label>
                  <input
                    id="reg-studentid"
                    type="text"
                    value={values.studentIdNumber}
                    onChange={(e) => setField('studentIdNumber', e.target.value)}
                    placeholder="Only if required by your campus"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-[#64748B]">
                    We only request identification details when needed for campus verification.
                  </p>
                  {errors.studentIdNumber && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.studentIdNumber}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Section 3: Emergency Contact */}
            <fieldset className="space-y-4 border-t border-[#E2E8F0] pt-6">
              <legend className="text-sm font-semibold text-[#17233A]">
                3. Emergency contact information
              </legend>
              <p className="text-xs leading-relaxed text-[#4B5B73]">
                Stored privately under your account as priority contact #1 for future emergency notifications.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="reg-ec-name" className="block text-sm font-medium text-[#17233A]">
                    Contact full name
                  </label>
                  <input
                    id="reg-ec-name"
                    type="text"
                    value={values.emergencyContactName}
                    onChange={(e) => setField('emergencyContactName', e.target.value)}
                    placeholder="Parent, guardian, sibling, or trusted friend"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.emergencyContactName && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.emergencyContactName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-ec-rel" className="block text-sm font-medium text-[#17233A]">
                    Relationship
                  </label>
                  <input
                    id="reg-ec-rel"
                    type="text"
                    value={values.emergencyContactRelationship}
                    onChange={(e) => setField('emergencyContactRelationship', e.target.value)}
                    placeholder="e.g. Mother, Guardian, Roommate"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.emergencyContactRelationship && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.emergencyContactRelationship}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-ec-phone" className="block text-sm font-medium text-[#17233A]">
                    Contact phone number
                  </label>
                  <input
                    id="reg-ec-phone"
                    type="tel"
                    value={values.emergencyContactPhone}
                    onChange={(e) => setField('emergencyContactPhone', e.target.value)}
                    placeholder="+2348098765432"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.emergencyContactPhone && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.emergencyContactPhone}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Section 4: Account Password */}
            <fieldset className="space-y-4 border-t border-[#E2E8F0] pt-6">
              <legend className="text-sm font-semibold text-[#17233A]">
                4. Password
              </legend>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-password" className="block text-sm font-medium text-[#17233A]">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    value={values.password}
                    onChange={(e) => setField('password', e.target.value)}
                    placeholder="Minimum 10 characters"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.password && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#17233A]">
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={values.confirmPassword}
                    onChange={(e) => setField('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                  {errors.confirmPassword && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#C92A35]">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              <ul className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                {[
                  { ok: passwordChecks.minLength, label: 'At least 10 characters' },
                  { ok: passwordChecks.hasUppercase, label: 'One uppercase letter (A–Z)' },
                  { ok: passwordChecks.hasLowercase, label: 'One lowercase letter (a–z)' },
                  { ok: passwordChecks.hasNumber, label: 'One number (0–9)' },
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
            </fieldset>

            {/* Section 5: Consent & Privacy Controls */}
            <fieldset className="space-y-4 border-t border-[#E2E8F0] pt-6">
              <legend className="text-sm font-semibold text-[#17233A]">
                5. Privacy &amp; consent controls
              </legend>

              <label className="flex items-start gap-3 text-sm leading-relaxed text-[#17233A]">
                <input
                  type="checkbox"
                  checked={values.acceptedTerms}
                  onChange={(e) => setField('acceptedTerms', e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#185ADB] focus:ring-[#185ADB]"
                />
                <span>
                  I have read and accept the{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('/privacy-terms')}
                    className="font-medium text-[#185ADB] underline underline-offset-2 hover:text-[#1348B5]"
                  >
                    Privacy Policy and Terms of Use
                  </button>{' '}
                  for creating a sAIve me student account.
                </span>
              </label>
              {errors.acceptedTerms && (
                <p role="alert" className="-mt-2 text-xs font-medium text-[#C92A35]">
                  {errors.acceptedTerms}
                </p>
              )}

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-4">
                <label className="flex items-start gap-3 text-sm leading-relaxed text-[#17233A]">
                  <input
                    type="checkbox"
                    checked={values.locationSharingConsent}
                    onChange={(e) =>
                      setField('locationSharingConsent', e.target.checked)
                    }
                    className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#185ADB] focus:ring-[#185ADB]"
                  />
                  <span>
                    <span className="font-medium">Optional: Enable future location-sharing permission</span>
                    <span className="block mt-1 text-xs text-[#4B5B73]">
                      Leave unchecked if you prefer not to grant permission now. sAIve me never collects background location during registration and only shares coordinates inside time-boxed sessions you explicitly start.
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>

            {submitError && (
              <p
                role="alert"
                className="rounded-lg border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
              >
                {submitError}
              </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#E2E8F0] pt-6">
              <p className="text-sm text-[#4B5B73]">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="font-medium text-[#185ADB] hover:text-[#1348B5] underline underline-offset-4"
                >
                  Login
                </button>
              </p>
              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? 'Creating Account…' : 'Create Student Account'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
