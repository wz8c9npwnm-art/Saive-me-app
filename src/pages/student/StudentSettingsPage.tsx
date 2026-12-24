import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getSupabaseClient } from '../../services/supabase/client';
import { ROLE_LABELS } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function StudentSettingsPage() {
  const { supabaseConfigured, user, profile, refreshProfile } = useAuth();
  const [savingConsent, setSavingConsent] = useState(false);
  const [consentMessage, setConsentMessage] = useState<string | null>(null);

  const handleToggleLocationConsent = async () => {
    const client = getSupabaseClient();
    if (!client || !user || !profile) {
      setConsentMessage(
        'Connect Supabase and sign in to update location-sharing consent preferences.'
      );
      return;
    }

    setSavingConsent(true);
    setConsentMessage(null);
    const nextValue = !profile.locationSharingConsent;

    try {
      const { error } = await client
        .from('profiles')
        .update({ location_sharing_consent: nextValue })
        .eq('id', user.id);

      if (error) {
        setConsentMessage('Unable to update consent preference. Please try again.');
        return;
      }

      await refreshProfile();
      setConsentMessage(
        nextValue
          ? 'Location-sharing consent enabled. Coordinates are still only shared when you start an active session.'
          : 'Location-sharing consent withdrawn. New location-sharing sessions are blocked on the database.'
      );
    } finally {
      setSavingConsent(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Account &amp; Privacy Settings
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Manage profile visibility and explicit location-sharing consent controls stored in Supabase.
        </p>
      </div>

      {!supabaseConfigured && (
        <IntegrationNotice
          title="Profile editing is locked in preview mode"
          description="Once Supabase Auth is connected, authenticated students can view their verified campus profile and update location-sharing consent directly."
        />
      )}

      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#17233A]">
          Student profile details
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            { label: 'Full name', value: profile?.fullName ?? '', placeholder: 'Stored in profiles.full_name' },
            { label: 'Email address', value: profile?.email ?? user?.email ?? '', placeholder: 'Stored in auth.users.email' },
            { label: 'Account role', value: profile ? ROLE_LABELS[profile.role] : '', placeholder: 'Assigned server-side (student)' },
            { label: 'University / Institution', value: profile?.institutionName ?? '', placeholder: 'Stored in profiles.institution_name' },
            { label: 'Department', value: profile?.department ?? '', placeholder: 'Stored in profiles.department' },
            { label: 'Student ID (optional)', value: profile?.matricNumber ?? '', placeholder: 'Stored in profiles.matric_number' },
            { label: 'Mobile phone number', value: profile?.phoneNumber ?? '', placeholder: 'Stored in profiles.phone_number' },
            {
              label: 'Privacy policy accepted',
              value: profile?.termsAcceptedAt ? profile.privacyPolicyVersion ?? 'Accepted' : '',
              placeholder: 'Recorded at registration',
            },
          ].map((field) => (
            <div key={field.label}>
              <label className="block text-sm font-medium text-[#17233A]">
                {field.label}
              </label>
              <input
                type="text"
                readOnly
                disabled={!profile}
                value={field.value}
                placeholder={field.placeholder}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#64748B]"
              />
            </div>
          ))}
        </div>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-base font-semibold text-[#17233A]">
              Location-sharing consent
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
              Current state:{' '}
              <span className="font-semibold text-[#17233A]">
                {profile
                  ? profile.locationSharingConsent
                    ? 'Opted in (session-only)'
                    : 'Not granted'
                  : 'Unavailable (not signed in)'}
              </span>
              . Database policies block location session creation whenever consent is disabled.
            </p>
          </div>
          <Button
            variant={profile?.locationSharingConsent ? 'secondary' : 'primary'}
            size="sm"
            disabled={!profile || savingConsent}
            onClick={handleToggleLocationConsent}
          >
            {savingConsent
              ? 'Saving…'
              : profile?.locationSharingConsent
                ? 'Withdraw Consent'
                : 'Grant Consent'}
          </Button>
        </div>

        {consentMessage && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-4 py-3 text-xs text-[#17233A]"
          >
            {consentMessage}
          </p>
        )}
      </section>
    </div>
  );
}
