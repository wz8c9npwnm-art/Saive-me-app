import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, RefreshCw, ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  adminService,
  type AuditLogEntry,
  type RoleAuditEntry,
} from '../../services/admin/adminService';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function AdminAuditLogsPage() {
  const { role } = useAuth();
  const configured = adminService.isConfigured();
  const [adminLogs, setAdminLogs] = useState<AuditLogEntry[]>([]);
  const [roleLogs, setRoleLogs] = useState<RoleAuditEntry[]>([]);
  const [tab, setTab] = useState<'operational' | 'roles'>('operational');
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const restricted = role === 'responder';

  const loadLogs = useCallback(async () => {
    if (!configured || restricted) {
      setAdminLogs([]);
      setRoleLogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchAuditLogs();
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Unable to load audit logs.');
    } else {
      setAdminLogs(res.data.adminLogs);
      setRoleLogs(res.data.roleLogs);
    }
    setLoading(false);
  }, [configured, restricted]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  if (restricted) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Audit Logs
        </h1>
        <EmptyBlueprintState
          icon={ShieldOff}
          title="Restricted to administrators"
          description="Operational and role-change audit trails are visible only to university administrators (campus-scoped) and super administrators."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Append-only records of incident status changes and account role updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#E2E8F0]/70 p-1">
            <button
              type="button"
              onClick={() => setTab('operational')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium ${
                tab === 'operational' ? 'bg-white text-[#17233A] shadow-sm' : 'text-[#4B5B73]'
              }`}
            >
              Operational
            </button>
            <button
              type="button"
              onClick={() => setTab('roles')}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium ${
                tab === 'roles' ? 'bg-white text-[#17233A] shadow-sm' : 'text-[#4B5B73]'
              }`}
            >
              Role Changes
            </button>
          </div>
          <Button size="sm" variant="secondary" disabled={loading} onClick={loadLogs}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Audit log tables not connected"
          description="Database triggers write automatically to public.admin_audit_log and public.role_audit_log once Supabase is active."
        />
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
      ) : tab === 'operational' ? (
        adminLogs.length === 0 ? (
          <EmptyBlueprintState
            icon={ClipboardList}
            title="No operational audit events"
            description="Every incident status transition performed by responders or administrators writes an immutable record here."
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
                <tr>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Actor Role</th>
                  <th className="px-5 py-3.5">Summary</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {adminLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#185ADB]">
                      {log.action}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#4B5B73]">
                      {log.actorRole || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#17233A]">{log.summary}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : roleLogs.length === 0 ? (
        <EmptyBlueprintState
          icon={ClipboardList}
          title="No role change records"
          description="Only super administrators may modify account roles. Every role transition is logged automatically by a PostgreSQL trigger."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
              <tr>
                <th className="px-5 py-3.5">Previous Role</th>
                <th className="px-5 py-3.5">New Role</th>
                <th className="px-5 py-3.5">Target User ID</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {roleLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#4B5B73]">
                    {log.previousRole}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs font-medium text-[#185ADB]">
                    {log.newRole}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#64748B]">
                    {log.targetUserId}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
