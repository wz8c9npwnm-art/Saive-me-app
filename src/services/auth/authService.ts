import { getSupabaseClient, isSupabaseConfigured } from '../supabase/client';
import type { ServiceResult } from '../backend/apiClient';
import {
  PRIVACY_POLICY_VERSION,
  type UserProfile,
  type UserRole,
} from '../../types/domain';
import { normalizePhoneNumber } from './validation';

export interface SignInPayload {
  email: string;
  password: string;
}

export interface RegisterStudentPayload {
  fullName: string;
  email: string;
  phoneNumber: string;
  university: string;
  department: string;
  studentIdNumber?: string;
  password: string;
  emergencyContactName: string;
  emergencyContactRelationship: string;
  emergencyContactPhone: string;
  acceptedTerms: boolean;
  locationSharingConsent: boolean;
}

export interface SignInResult {
  userId: string;
  email: string;
  emailVerified: boolean;
  profile: UserProfile | null;
}

function mapProfileRow(row: {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  institution_id: string | null;
  institution_name: string | null;
  department: string | null;
  matric_number: string | null;
  faculty: string | null;
  phone_number: string | null;
  terms_accepted_at: string | null;
  privacy_policy_version: string | null;
  location_sharing_consent: boolean;
  location_consent_updated_at: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    institutionId: row.institution_id,
    institutionName: row.institution_name,
    department: row.department,
    matricNumber: row.matric_number,
    faculty: row.faculty,
    phoneNumber: row.phone_number,
    termsAcceptedAt: row.terms_accepted_at,
    privacyPolicyVersion: row.privacy_policy_version,
    locationSharingConsent: row.location_sharing_consent,
    locationConsentUpdatedAt: row.location_consent_updated_at,
    onboardingCompleted: row.onboarding_completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function sanitizeAuthError(message: string | undefined, fallback: string): string {
  if (!message) return fallback;
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address has not been verified yet. Check your inbox or request a new verification email.';
  }
  if (lower.includes('already registered') || lower.includes('user already exists')) {
    return 'An account with this email address already exists. Try logging in or recovering your password.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return fallback;
}

/**
 * Authoritative Supabase Authentication service.
 * - Never stores plaintext passwords or logs credentials.
 * - Never sends a client-assigned role during registration; PostgreSQL triggers force role='student'.
 * - Fetches role and permissions strictly from public.profiles on the backend database.
 */
export const authService = {
  isReady(): boolean {
    return isSupabaseConfigured();
  },

  async fetchProfile(userId: string): Promise<UserProfile | null> {
    const client = getSupabaseClient();
    if (!client) return null;

    const { data, error } = await client
      .from('profiles')
      .select(
        'id, email, full_name, role, institution_id, institution_name, department, matric_number, faculty, phone_number, terms_accepted_at, privacy_policy_version, location_sharing_consent, location_consent_updated_at, onboarding_completed, created_at, updated_at'
      )
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapProfileRow(data);
  },

  async signIn(payload: SignInPayload): Promise<ServiceResult<SignInResult>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Supabase Authentication is not configured in this environment yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live login.',
      };
    }

    const { data, error } = await client.auth.signInWithPassword({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        error: sanitizeAuthError(error?.message, 'Unable to sign in. Please verify your details.'),
      };
    }

    const emailVerified = Boolean(data.user.email_confirmed_at);
    const profile = await this.fetchProfile(data.user.id);

    return {
      ok: true,
      data: {
        userId: data.user.id,
        email: data.user.email ?? payload.email.trim().toLowerCase(),
        emailVerified,
        profile,
      },
    };
  },

  async registerStudent(
    payload: RegisterStudentPayload
  ): Promise<ServiceResult<{ email: string; needsEmailVerification: boolean }>> {
    if (!payload.acceptedTerms) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'You must accept the Privacy Policy and Terms of Use before registering.',
      };
    }

    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Supabase Authentication is not configured in this environment yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to activate student registration.',
      };
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/login?verified=1`
        : undefined;

    // IMPORTANT: Never pass a `role` field from the client.
    // The database trigger `handle_new_auth_user()` always sets role = 'student'.
    const { data, error } = await client.auth.signUp({
      email: normalizedEmail,
      password: payload.password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: payload.fullName.trim(),
          phone_number: normalizePhoneNumber(payload.phoneNumber),
          institution_name: payload.university.trim(),
          department: payload.department.trim(),
          matric_number: payload.studentIdNumber?.trim() || null,
          emergency_contact_name: payload.emergencyContactName.trim(),
          emergency_contact_relationship: payload.emergencyContactRelationship.trim(),
          emergency_contact_phone: normalizePhoneNumber(payload.emergencyContactPhone),
          terms_accepted: true,
          privacy_policy_version: PRIVACY_POLICY_VERSION,
          location_sharing_consent: Boolean(payload.locationSharingConsent),
        },
      },
    });

    if (error || !data.user) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: sanitizeAuthError(
          error?.message,
          'Unable to create your student account right now. Please try again.'
        ),
      };
    }

    return {
      ok: true,
      data: {
        email: normalizedEmail,
        needsEmailVerification: !data.user.email_confirmed_at,
      },
    };
  },

  async resendVerificationEmail(email: string): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Supabase Authentication is not configured yet. Verification emails cannot be dispatched.',
      };
    }

    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/login?verified=1`
        : undefined;

    const { error } = await client.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: redirectUrl },
    });

    if (error) {
      return {
        ok: false,
        code: 'NETWORK_ERROR',
        error: sanitizeAuthError(
          error.message,
          'Unable to resend verification email. Please wait a moment and try again.'
        ),
      };
    }

    return { ok: true, data: null };
  },

  async requestPasswordRecovery(email: string): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Supabase Authentication is not configured yet. Password recovery emails cannot be dispatched.',
      };
    }

    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/reset-password`
        : undefined;

    await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });

    // Always return neutral success to prevent account enumeration.
    return { ok: true, data: null };
  },

  async updatePassword(newPassword: string): Promise<ServiceResult<null>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        code: 'NOT_CONFIGURED',
        error:
          'Supabase Authentication is not configured yet. Password updates require an active recovery session.',
      };
    }

    const { error } = await client.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        error: sanitizeAuthError(
          error.message,
          'Unable to update password. Your recovery link may have expired.'
        ),
      };
    }

    return { ok: true, data: null };
  },

  async signOut(): Promise<void> {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
  },
};
