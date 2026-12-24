import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/admin/adminService';
import { ROLE_LABELS, type UserProfile, type UserRole } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

const ROLE_MATRIX = [
  {
    role: 'super_admin',
    title: 'Super Administrator',
    scope: 'Platform-wide',
    capabilities:
      'Onboard tertiary institutions, assign backend roles (audited), review platform-wide analytics and audit logs, configure ARIA policies, and monitor integrations.',
  },
  {
    role: 'campus_admin',
    title: 'University Administrator',
    scope: 'Assigned institution',
    capabilities:
      'Manage registered students (without private location sessions), campus safe zones, safety resources, notification delivery logs, and institution-scoped incidents & reports.',
  },
  {
    role: 'responder',
    title: 'Authorised University Security Personnel',
    scope: 'Assigned institution',
    capabilities:
      'Monitor active emergency incidents, view active emergency alert coordinates, and execute the incident resolution workflow. Restricted from general student lists and platform logs.',
  },
  {
    role: 'student',
    title: 'Student',
    scope: 'Self only',
    capabilities:
      'Manage own profile, trusted contacts, opt-in location-sharing sessions, emergency alerts, and private ARIA conversations.',
  },
];

export function AdminUsersPage() {
  const { role, user } = useAuth();
  const configured = adminService.isConfigured();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(configured && role === 'super_admin');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isSuperAdmin = role === 'super_admin';
  const restricted = role === 'responder';

  const loadProfiles = useCallback(async () => {
    if (!configured || !isSuperAdmin) {
      setProfiles([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchManagedProfiles();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load accounts.');
    } else {
      setProfiles(res.data ?? []);
    }
    setLoading(false);
  }, [configured, isSuperAdmin]);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  const handleRoleChange = async (targetUserId: string, nextRole: UserRole) => {
    setUpdatingId(targetUserId);
    setFeedback(null);
    const res = await adminService.updateUserRole(targetUserId, nextRole);
    setUpdatingId(null);

    if (!res.ok) {
      setFeedback(res.error ?? 'Unable to update role.');
      return;
    }

    setFeedback(`Role updated to ${ROLE_LABELS[nextRole]}. Change recorded in role_audit_log.`);
    await loadProfiles();
  };

  if (restricted) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Roles &amp; Access Control
        </h1>
        <EmptyBlueprintState
          icon={ShieldOff}
          title="Restricted to administrators"
          description="Role management and account permissions are available only to university administrators (read-only overview) and super administrators."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Roles &amp; Access Control
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Access matrix enforced authoritatively by Supabase PostgreSQL Row Level Security and triggers.
          </p>
        </div>

        {isSuperAdmin && (
          <Button size="sm" variant="secondary" disabled={loading} onClick={loadProfiles}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh Accounts</span>
          </Button>
        )}
      </div>

      {!configured && (
        <IntegrationNotice
          title="User role management requires Supabase Auth"
          description="Live role assignment is disabled until Supabase is connected. Every role update is strictly restricted to super_admin on the database backend."
        />
      )}

      {feedback && (
        <p
          role="status"
          className="rounded-xl border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm text-[#17233A]"
        >
          {feedback}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
            <tr>
              <th className="px-6 py-3.5">Role</th>
              <th className="px-6 py-3.5">Data Scope</th>
              <th className="px-6 py-3.5">Authorised Permissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {ROLE_MATRIX.map((row) => (
              <tr key={row.role}>
                <td className="px-6 py-4 align-top">
                  <p className="font-semibold text-[#17233A]">{row.title}</p>
                  <code className="font-mono text-xs text-[#185ADB]">{row.role}</code>
                </td>
                <td className="px-6 py-4 align-top text-xs font-medium text-[#17233A] whitespace-nowrap">
                  {row.scope}
                </td>
                <td className="px-6 py-4 align-top text-[#4B5B73] leading-relaxed">
                  {row.capabilities}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isSuperAdmin && configured && (
        <section className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] px-6 py-4">
            <h2 className="text-sm font-semibold text-[#17233A]">
              Manage account roles (Super Administrator)
            </h2>
          </div>
          {loading ? (
            <div className="p-6 text-sm text-[#4B5B73]">Loading accounts…</div>
          ) : profiles.length === 0 ? (
            <div className="p-6 text-sm text-[#4B5B73]">No accounts loaded yet.</div>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Institution</th>
                  <th className="px-5 py-3">Assigned Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {profiles.map((account) => (
                  <tr key={account.id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#17233A]">{account.fullName}</p>
                      <p className="text-xs text-[#64748B]">{account.email}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#4B5B73]">
                      {account.institutionName || '—'}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        aria-label={`Role for ${account.fullName}`}
                        disabled={updatingId === account.id || account.id === user?.id}
                        value={account.role}
                        onChange={(e) =>
                          handleRoleChange(account.id, e.target.value as UserRole)
                        }
                        className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#17233A] disabled:bg-[#F7F9FC] disabled:text-[#64748B]"
                      >
                        <option value="student">Student</option>
                        <option value="responder">Security Personnel</option>
                        <option value="campus_admin">University Administrator</option>
                        <option value="super_admin">Super Administrator</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}
