import { useCallback, useEffect, useState } from 'react';
import { Bell, RefreshCw, X } from 'lucide-react';
import { adminService } from '../../services/admin/adminService';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
} from '../../services/student/studentDashboardService';
import type { AlertStatus, EmergencyAlert } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

type StatusFilter = 'all' | 'active' | 'triggered' | 'acknowledged' | 'responding' | 'resolved';

const FILTER_OPTIONS: ReadonlyArray<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'triggered', label: 'Triggered' },
  { id: 'acknowledged', label: 'Acknowledged' },
  { id: 'responding', label: 'Responding' },
  { id: 'resolved', label: 'Resolved' },
];

export function AdminIncidentsPage() {
  const configured = adminService.isConfigured();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [incidents, setIncidents] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<EmergencyAlert | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [updating, setUpdating] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadIncidents = useCallback(async () => {
    if (!configured) {
      setIncidents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchIncidents(statusFilter);
    if (!res.ok) {
      setError(res.error ?? 'Unable to load incidents.');
      setIncidents([]);
    } else {
      setIncidents(res.data ?? []);
    }
    setLoading(false);
  }, [configured, statusFilter]);

  useEffect(() => {
    void loadIncidents();
  }, [loadIncidents]);

  const handleTransition = async (nextStatus: AlertStatus) => {
    if (!selected) return;
    setUpdating(true);
    setFeedback(null);

    const res = await adminService.updateIncidentStatus(
      selected.id,
      nextStatus,
      resolutionNote
    );

    if (!res.ok) {
      setFeedback(res.error ?? 'Unable to update incident status.');
    } else {
      setFeedback(`Incident marked as ${ALERT_STATUS_LABELS[nextStatus]}. Audit log recorded.`);
      setResolutionNote('');
      setSelected(null);
      await loadIncidents();
    }
    setUpdating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Emergency Incident Management
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Review alerts and run the audited resolution workflow scoped to your university.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter incident status"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#E2E8F0]/70 p-1"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(opt.id)}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-[#17233A] shadow-sm'
                      : 'text-[#4B5B73] hover:text-[#17233A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <Button size="sm" variant="secondary" disabled={loading} onClick={loadIncidents}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Emergency alert database is not connected"
          description="Live incident records and resolution transitions require Supabase PostgreSQL (public.emergency_alerts). Coordinates are only exposed while an alert is active."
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

      {feedback && (
        <p
          role="status"
          className="rounded-xl border border-[#D3E3FD] bg-[#EAF2FF] px-4 py-3 text-sm text-[#17233A]"
        >
          {feedback}
        </p>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : incidents.length === 0 ? (
        <EmptyBlueprintState
          icon={Bell}
          title={`No ${statusFilter === 'all' ? '' : `${statusFilter} `}incidents recorded`}
          description="Authorised responders and campus administrators see only incidents within their institution boundary. No sample incidents are generated."
          meta="Lifecycle: triggered → acknowledged → responding → resolved"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
              <tr>
                <th className="px-5 py-3.5">Incident Type</th>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Location Access</th>
                <th className="px-5 py-3.5">Created</th>
                <th className="px-5 py-3.5 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {incidents.map((item) => (
                <tr key={item.id} className="hover:bg-[#F7F9FC]">
                  <td className="px-5 py-4 font-medium text-[#17233A]">
                    {ALERT_TYPE_LABELS[item.type]}
                  </td>
                  <td className="px-5 py-4 text-xs capitalize text-[#4B5B73]">
                    {item.severity}
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-[#17233A]">
                    {ALERT_STATUS_LABELS[item.status]}
                  </td>
                  <td className="px-5 py-4 text-xs text-[#4B5B73]">
                    {item.location ? 'Active coordinates attached' : 'Withheld / none'}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleString()}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelected(item);
                        setResolutionNote('');
                        setFeedback(null);
                      }}
                    >
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Incident Resolution Workflow Modal/Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17233A]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="incident-dialog-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="incident-dialog-title" className="text-lg font-bold text-[#17233A]">
                  {ALERT_TYPE_LABELS[selected.type]}
                </h2>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Current status: {ALERT_STATUS_LABELS[selected.status]} &middot; Severity: {selected.severity}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close incident dialog"
                onClick={() => setSelected(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5B73] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] p-4 text-sm text-[#4B5B73]">
              <p className="font-medium text-[#17233A]">Student Note</p>
              <p className="mt-1">{selected.note || 'No context note submitted.'}</p>
            </div>

            <div className="mt-4">
              <label
                htmlFor="resolution-note"
                className="block text-sm font-medium text-[#17233A]"
              >
                Responder / resolution note
              </label>
              <textarea
                id="resolution-note"
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Record actions taken or resolution outcome..."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {selected.status === 'triggered' && (
                <Button
                  size="sm"
                  disabled={updating}
                  onClick={() => handleTransition('acknowledged')}
                >
                  Acknowledge Alert
                </Button>
              )}
              {(selected.status === 'triggered' || selected.status === 'acknowledged') && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={updating}
                  onClick={() => handleTransition('responding')}
                >
                  Mark Responding
                </Button>
              )}
              {selected.status !== 'resolved' && selected.status !== 'cancelled' && (
                <Button
                  size="sm"
                  variant="primary"
                  disabled={updating}
                  onClick={() => handleTransition('resolved')}
                >
                  Resolve Incident
                </Button>
              )}
              {selected.status !== 'resolved' && selected.status !== 'cancelled' && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={updating}
                  onClick={() => handleTransition('cancelled')}
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
