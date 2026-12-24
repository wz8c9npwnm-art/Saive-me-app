import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  MapPin,
  RefreshCw,
  Route,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
  fetchStudentDashboardData,
  type StudentDashboardData,
} from '../../services/student/studentDashboardService';
import { ROLE_LABELS } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface StudentDashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

const SAFETY_TIPS = [
  {
    title: 'Walk in well-lit groups after dark',
    detail: 'Use main campus corridors between libraries, hostels, and staffed security gates during evening hours.',
  },
  {
    title: 'Keep emergency numbers offline',
    detail: 'Save your campus security desk number alongside Nigeria’s emergency line (112) in your phone favourites.',
  },
  {
    title: 'Share travel windows with someone you trust',
    detail: 'Before leaving late lectures or off-campus study spots, tell a roommate or family member your expected arrival time.',
  },
];

const EMPTY_DASHBOARD: StudentDashboardData = {
  trustedContacts: [],
  activeLocationSession: null,
  recentAlerts: [],
};

export function StudentDashboardPage({ onNavigate }: StudentDashboardPageProps) {
  const { supabaseConfigured, user, profile, emailVerified } = useAuth();
  const [data, setData] = useState<StudentDashboardData>(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState<boolean>(supabaseConfigured && Boolean(user));
  const [error, setError] = useState<string | null>(null);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);

  const loadDashboard = useCallback(
    async (showSuccessToast = false) => {
      if (!supabaseConfigured || !user) {
        setData(EMPTY_DASHBOARD);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setRefreshMessage(null);

      const result = await fetchStudentDashboardData(user.id);
      setData(result.data);
      setError(result.error);
      setLoading(false);

      if (showSuccessToast && !result.error) {
        setRefreshMessage('Dashboard synced with your Supabase account.');
      }
    },
    [supabaseConfigured, user]
  );

  useEffect(() => {
    void loadDashboard(false);
  }, [loadDashboard]);

  const firstName = profile?.fullName?.trim().split(/\s+/)[0];
  const locationConsentGranted = Boolean(profile?.locationSharingConsent);

  return (
    <div className="space-y-6">
      {/* 1. Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A] sm:text-[26px]">
            {firstName
              ? `Welcome back, ${firstName}`
              : 'Welcome to your safety dashboard'}
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Access emergency workflows, trusted contacts, ARIA guidance, and campus safety tools.
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          disabled={loading}
          onClick={() => loadDashboard(true)}
          className="self-start sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{loading ? 'Refreshing…' : 'Refresh'}</span>
        </Button>
      </div>

      {/* Backend / Feedback States */}
      {!supabaseConfigured && (
        <IntegrationNotice
          title="Supabase backend is not connected"
          description="Dashboard cards display empty structural states with zero fabricated alerts or statistics. Connect VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to load your live account data. In a real emergency in Nigeria, call 112."
        />
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          <span>{error}</span>
          <Button size="sm" variant="secondary" onClick={() => loadDashboard(false)}>
            Retry
          </Button>
        </div>
      )}

      {refreshMessage && (
        <p
          role="status"
          className="rounded-xl border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm text-[#17233A]"
        >
          {refreshMessage}
        </p>
      )}

      {/* Primary Action Row: 3. Emergency SOS Activation Card + 4. ARIA Shortcut */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-[#F6C8CC] bg-[#FFF5F5] p-6 lg:col-span-7">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E53945] text-white">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-xs font-medium text-[#7F1D24]">
                Dispatch relay pending
              </span>
            </div>
            <h2 className="mt-4 text-xl font-bold text-[#17233A]">
              Emergency SOS
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#4B5B73]">
              Open the two-step emergency alert workflow to select an incident category and review dispatch readiness. In an immediate threat, dial{' '}
              <span className="font-mono font-semibold text-[#17233A] tabular-nums">112</span>{' '}
              or campus security directly.
            </p>
          </div>
          <div className="mt-6">
            <Button
              variant="emergency"
              onClick={() => onNavigate('/student/emergency')}
            >
              Open Emergency SOS
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[#D3E3FD] bg-[#EAF2FF] p-6 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#185ADB] text-white">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="text-xs font-medium text-[#185ADB]">
                OpenAI route pending
              </span>
            </div>
            <h2 className="mt-4 text-xl font-bold text-[#17233A]">
              ARIA Safety Assistant
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
              Open the guided safety assistant workspace prepared for commute planning, checklists, and calm decision support.
            </p>
          </div>
          <div className="mt-6">
            <Button onClick={() => onNavigate('/student/aria')}>
              Open ARIA
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>

      {/* Middle Row: 2. Student Profile Summary + 6. Location Sharing + 7. Safe Journey */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* 2. Student Profile Summary */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-[#17233A]">
              Profile Summary
            </h2>
          </div>

          <dl className="mt-4 flex-1 space-y-2 text-sm">
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#64748B]">Name</dt>
              <dd className="truncate font-medium text-[#17233A]">
                {profile?.fullName || 'Not signed in'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#64748B]">Institution</dt>
              <dd className="truncate font-medium text-[#17233A]">
                {profile?.institutionName || '—'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#64748B]">Department</dt>
              <dd className="truncate font-medium text-[#17233A]">
                {profile?.department || '—'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#64748B]">Role</dt>
              <dd className="font-medium text-[#17233A]">
                {profile ? ROLE_LABELS[profile.role] : '—'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-[#64748B]">Email status</dt>
              <dd className="font-medium text-[#17233A]">
                {user ? (emailVerified ? 'Verified' : 'Unverified') : '—'}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onNavigate('/student/settings')}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
          >
            <span>Manage profile &amp; privacy</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* 6. Location Sharing Status */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-[#17233A]">
              Location Sharing
            </h2>
          </div>

          {loading ? (
            <div className="mt-4 flex-1 space-y-2.5" aria-busy="true">
              <div className="h-5 w-2/3 animate-pulse rounded bg-[#F1F5F9]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#F1F5F9]" />
            </div>
          ) : (
            <div className="mt-4 flex-1 space-y-2 text-sm">
              <p className="font-semibold text-[#17233A]">
                {data.activeLocationSession ? 'Active share session' : 'No active session'}
              </p>
              <p className="text-[#4B5B73] leading-relaxed">
                {data.activeLocationSession
                  ? `Expires at ${new Date(data.activeLocationSession.expiresAt).toLocaleTimeString()}.`
                  : user
                    ? locationConsentGranted
                      ? 'Consent granted. Location is only shared during sessions you start.'
                      : 'Consent not granted. Background location is never collected.'
                    : 'Connect Supabase and opt in before starting any time-boxed location session.'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => onNavigate('/student/location')}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
          >
            <span>Open location sharing</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* 7. Safe Journey Shortcut */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <Route className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-[#17233A]">
              Safe Journey
            </h2>
          </div>

          <p className="mt-4 flex-1 text-sm leading-relaxed text-[#4B5B73]">
            Plan a timed check-in window for evening commutes between lectures, libraries, and hostels, and review the pre-journey checklist.
          </p>

          <button
            type="button"
            onClick={() => onNavigate('/student/journey')}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
          >
            <span>Plan a safe journey</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Data Row: 5. Trusted Contacts Summary + 9. Recent Emergency Activity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 5. Trusted Contacts Summary */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
                <Users className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#17233A]">
                  Trusted Contacts
                </h2>
                <p className="text-xs text-[#64748B] tabular-nums">
                  {loading
                    ? 'Loading…'
                    : supabaseConfigured && user
                      ? `${data.trustedContacts.length} of 5 saved`
                      : 'Database not connected'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex-1">
            {loading ? (
              <div className="space-y-2.5" aria-busy="true">
                <div className="h-12 animate-pulse rounded-lg bg-[#F1F5F9]" />
                <div className="h-12 animate-pulse rounded-lg bg-[#F1F5F9]" />
              </div>
            ) : data.trustedContacts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F7F9FC] px-4 py-5 text-sm leading-relaxed text-[#4B5B73]">
                No trusted contacts loaded yet. Add verified family members, guardians, or roommates once your account is connected.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {data.trustedContacts.slice(0, 3).map((contact) => (
                  <li
                    key={contact.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#17233A]">
                        {contact.fullName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {contact.relationship}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#4B5B73] tabular-nums shrink-0">
                      Priority {contact.priorityOrder}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/student/contacts')}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
          >
            <span>Manage trusted contacts</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* 9. Recent Emergency Activity */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#17233A]">
                Recent Emergency Activity
              </h2>
              <p className="text-xs text-[#64748B]">
                Verified records loaded from your account history only
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/student/emergency')}
              className="text-xs font-medium text-[#185ADB] hover:text-[#1348B5] whitespace-nowrap shrink-0"
            >
              SOS workflow
            </button>
          </div>

          <div className="mt-4 flex-1">
            {loading ? (
              <div className="space-y-2.5" aria-busy="true">
                <div className="h-12 animate-pulse rounded-lg bg-[#F1F5F9]" />
                <div className="h-12 animate-pulse rounded-lg bg-[#F1F5F9]" />
              </div>
            ) : data.recentAlerts.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F7F9FC] px-4 py-8 text-center text-sm text-[#4B5B73]">
                No emergency alerts recorded on this account.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {data.recentAlerts.map((alert) => (
                  <li
                    key={alert.id}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#17233A]">
                        {ALERT_TYPE_LABELS[alert.type]}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {ALERT_STATUS_LABELS[alert.status]}
                        {alert.note ? ` · ${alert.note}` : ''}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Bottom Row: 10. Notification Centre + 8. Safety Tips */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 10. Notification Centre */}
        <section className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FF] text-[#185ADB]">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#17233A]">
                Notification Centre
              </h2>
              <p className="text-xs text-[#64748B] tabular-nums">
                {loading
                  ? 'Loading…'
                  : supabaseConfigured && user
                    ? `${data.recentAlerts.length} alert updates`
                    : 'No feed connected'}
              </p>
            </div>
          </div>

          <p className="mt-4 flex-1 text-sm leading-relaxed text-[#4B5B73]">
            {data.recentAlerts.length > 0
              ? `Latest update: ${ALERT_TYPE_LABELS[data.recentAlerts[0].type]} (${ALERT_STATUS_LABELS[data.recentAlerts[0].status]}).`
              : 'Review campus responder acknowledgements, alert status updates, and account verification notices.'}
          </p>

          <button
            type="button"
            onClick={() => onNavigate('/student/notifications')}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#185ADB] hover:text-[#1348B5]"
          >
            <span>Open notification centre</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>

        {/* 8. Safety Tips */}
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-semibold text-[#17233A]">
            Everyday Campus Safety Tips
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Practical guidance for daily movement across Nigerian tertiary campuses
          </p>
          <ul className="mt-4 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
            {SAFETY_TIPS.map((tip) => (
              <li key={tip.title} className="py-3.5">
                <p className="text-sm font-semibold text-[#17233A]">{tip.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
                  {tip.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
