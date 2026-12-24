import { useCallback, useEffect, useState } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { useAuth } from '../../contexts/AuthContext';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
  fetchStudentDashboardData,
} from '../../services/student/studentDashboardService';
import type { EmergencyAlert } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface StudentNotificationsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function StudentNotificationsPage({
  onNavigate,
}: StudentNotificationsPageProps) {
  const { supabaseConfigured, user } = useAuth();
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [loading, setLoading] = useState(supabaseConfigured && Boolean(user));
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!supabaseConfigured || !user) {
      setAlerts([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const result = await fetchStudentDashboardData(user.id);
    setAlerts(result.data.recentAlerts);
    setError(result.error);
    setLoading(false);
  }, [supabaseConfigured, user]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Notification Centre
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Safety alerts, verification reminders, and campus response updates.
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          disabled={loading}
          onClick={loadNotifications}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {!supabaseConfigured && (
        <IntegrationNotice
          title="Notification feed is not connected"
          description="Live alert status updates and campus notices require Supabase connection and push/SMS gateways. No simulated notifications are displayed."
        />
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F6C8CC] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7F1D24]"
        >
          <span>{error}</span>
          <Button size="sm" variant="secondary" onClick={loadNotifications}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true" aria-label="Loading notifications">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="h-20 animate-pulse rounded-xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <EmptyBlueprintState
          icon={Bell}
          title="No notifications yet"
          description="When you trigger an alert or receive a status update from campus responders, it will appear here in chronological order."
          action={
            <Button variant="secondary" size="sm" onClick={() => onNavigate('/student')}>
              Back to Overview
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex flex-col gap-1.5 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-[#17233A]">
                  {ALERT_TYPE_LABELS[alert.type]} &middot; {ALERT_STATUS_LABELS[alert.status]}
                </p>
                <p className="mt-0.5 text-xs text-[#4B5B73]">
                  {alert.note || 'No additional note attached.'}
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
  );
}
