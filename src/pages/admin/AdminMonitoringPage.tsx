import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowRight, RefreshCw } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { adminService } from '../../services/admin/adminService';
import { getSupabaseClient } from '../../services/supabase/client';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
} from '../../services/student/studentDashboardService';
import type { EmergencyAlert } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface AdminMonitoringPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdminMonitoringPage({ onNavigate }: AdminMonitoringPageProps) {
  const configured = adminService.isConfigured();
  const [activeAlerts, setActiveAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [realtimeSubscribed, setRealtimeSubscribed] = useState(false);

  const loadActive = useCallback(async () => {
    if (!configured) {
      setActiveAlerts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchIncidents('active');
    if (!res.ok) {
      setError(res.error ?? 'Unable to load active emergency alerts.');
    } else {
      setActiveAlerts(res.data ?? []);
    }
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    void loadActive();

    const client = getSupabaseClient();
    if (!client) return;

    const channel = client
      .channel('admin-active-alerts')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_alerts' },
        () => {
          void loadActive();
        }
      )
      .subscribe((status) => {
        setRealtimeSubscribed(status === 'SUBSCRIBED');
      });

    return () => {
      void client.removeChannel(channel);
    };
  }, [loadActive]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Active Incident Monitoring
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Displays only unresolved incidents (triggered, acknowledged, or responding) within your authorised university scope.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {configured && (
            <span className="text-xs text-[#64748B]">
              {realtimeSubscribed ? 'Realtime connected' : 'Manual sync'}
            </span>
          )}
          <Button size="sm" variant="secondary" disabled={loading} onClick={loadActive}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Realtime monitoring is not connected"
          description="Connect Supabase and enable Realtime replication on public.emergency_alerts to receive live incident updates for authorised security personnel."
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : activeAlerts.length === 0 ? (
        <EmptyBlueprintState
          icon={Activity}
          title="No active incidents"
          description="When a student triggers an emergency alert assigned to your institution, it will appear here immediately for acknowledgement and dispatch."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onNavigate('/admin/incidents')}
            >
              Open Incident History
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {activeAlerts.map((alert) => (
            <article
              key={alert.id}
              className="rounded-xl border border-[#F6C8CC] bg-white p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#C92A35]">
                    {alert.severity.toUpperCase()} &middot; {ALERT_STATUS_LABELS[alert.status]}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[#17233A]">
                    {ALERT_TYPE_LABELS[alert.type]}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                  {new Date(alert.createdAt).toLocaleTimeString()}
                </span>
              </div>

              <p className="mt-3 text-sm text-[#4B5B73]">
                {alert.note || 'No additional note provided by student.'}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <span className="text-xs text-[#64748B]">
                  {alert.location
                    ? 'Active location coordinates available'
                    : 'No coordinates attached'}
                </span>
                <Button
                  size="sm"
                  variant="emergency"
                  onClick={() => onNavigate('/admin/incidents')}
                >
                  Open Resolution Flow
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
