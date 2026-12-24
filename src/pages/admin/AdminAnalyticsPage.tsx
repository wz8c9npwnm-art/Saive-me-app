import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, RefreshCw, ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/admin/adminService';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
} from '../../services/student/studentDashboardService';
import type { EmergencyAlert } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function AdminAnalyticsPage() {
  const { role } = useAuth();
  const configured = adminService.isConfigured();
  const [incidents, setIncidents] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const restricted = role === 'responder';

  const loadAnalytics = useCallback(async () => {
    if (!configured || restricted) {
      setIncidents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchIncidents('all');
    if (!res.ok) {
      setError(res.error ?? 'Unable to load analytics data.');
    } else {
      setIncidents(res.data ?? []);
    }
    setLoading(false);
  }, [configured, restricted]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const byStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of incidents) {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    }
    return counts;
  }, [incidents]);

  const byType = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of incidents) {
      counts[item.type] = (counts[item.type] ?? 0) + 1;
    }
    return counts;
  }, [incidents]);

  const handleExportCsv = () => {
    if (incidents.length === 0) return;
    const header = ['id', 'type', 'severity', 'status', 'created_at', 'resolved_at'];
    const rows = incidents.map((i) => [
      i.id,
      i.type,
      i.severity,
      i.status,
      i.createdAt,
      i.resolvedAt ?? '',
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'saive-me-incident-report.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (restricted) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Analytics &amp; Reports
        </h1>
        <EmptyBlueprintState
          icon={ShieldOff}
          title="Restricted to administrators"
          description="Aggregated reports and CSV exports are available only to university administrators (own campus) and super administrators."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Calculated strictly from authorised backend records without fabricated projections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={incidents.length === 0}
            onClick={handleExportCsv}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </Button>
          <Button size="sm" variant="secondary" disabled={loading} onClick={loadAnalytics}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {!configured && (
        <IntegrationNotice
          title="No backend records available for reporting"
          description="Connect Supabase to compute live incident distributions and download anonymised CSV summaries (coordinates are excluded from exports)."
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
        <div className="h-56 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
      ) : incidents.length === 0 ? (
        <EmptyBlueprintState
          icon={BarChart3}
          title="No incident data to summarise"
          description="Once verified incidents are stored inside your institution scope, status and category breakdowns will render here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-base font-semibold text-[#17233A]">
              Incidents by status
            </h2>
            <dl className="mt-4 divide-y divide-[#E2E8F0] text-sm">
              {Object.entries(byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between py-2.5">
                  <dt className="text-[#4B5B73]">
                    {ALERT_STATUS_LABELS[status as keyof typeof ALERT_STATUS_LABELS] ?? status}
                  </dt>
                  <dd className="font-mono font-semibold text-[#17233A] tabular-nums">
                    {count}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-base font-semibold text-[#17233A]">
              Incidents by category
            </h2>
            <dl className="mt-4 divide-y divide-[#E2E8F0] text-sm">
              {Object.entries(byType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between py-2.5">
                  <dt className="text-[#4B5B73]">
                    {ALERT_TYPE_LABELS[type as keyof typeof ALERT_TYPE_LABELS] ?? type}
                  </dt>
                  <dd className="font-mono font-semibold text-[#17233A] tabular-nums">
                    {count}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
