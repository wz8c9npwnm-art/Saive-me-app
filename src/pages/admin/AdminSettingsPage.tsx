import { useAuth } from '../../contexts/AuthContext';
import { ROLE_LABELS } from '../../types/domain';
import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface AdminSettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdminSettingsPage({ onNavigate }: AdminSettingsPageProps) {
  const { supabaseConfigured, user, profile, role, signOut } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Administrator Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Account identity, backend-assigned permission level, and session controls.
        </p>
      </div>

      {!supabaseConfigured && (
        <IntegrationNotice
          title="No authenticated administrator session"
          description="Connect Supabase to display verified administrator profile details and institutional assignment."
        />
      )}

      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#17233A]">
          Account details
        </h2>
        <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm">
          <div>
            <dt className="text-[#64748B]">Full name</dt>
            <dd className="mt-1 font-medium text-[#17233A]">
              {profile?.fullName || 'Not signed in'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Email address</dt>
            <dd className="mt-1 font-medium text-[#17233A]">
              {profile?.email || user?.email || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Authoritative backend role</dt>
            <dd className="mt-1 font-medium text-[#17233A]">
              {role ? ROLE_LABELS[role] : 'Unavailable'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Assigned institution scope</dt>
            <dd className="mt-1 font-medium text-[#17233A]">
              {role === 'super_admin'
                ? 'Platform-wide (all institutions)'
                : profile?.institutionName || 'Scoped to assigned institution ID'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[#E2E8F0] pt-5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => onNavigate('/forgot-password')}
          >
            Reset Password
          </Button>
          {user && (
            <Button
              size="sm"
              variant="emergency"
              onClick={async () => {
                await signOut();
                onNavigate('/login');
              }}
            >
              Sign Out
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
