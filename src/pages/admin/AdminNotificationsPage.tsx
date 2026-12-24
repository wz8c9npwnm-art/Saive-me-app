import { useCallback, useEffect, useState } from 'react';
import { Bell, RefreshCw, ShieldOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  adminService,
  type NotificationDeliveryRecord,
} from '../../services/admin/adminService';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function AdminNotificationsPage() {
  const { role } = useAuth();
  const configured = adminService.isConfigured();
  const [records, setRecords] = useState<NotificationDeliveryRecord[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const restricted = role === 'responder';

  const loadRecords = useCallback(async () => {
    if (!configured || restricted) {
      setRecords([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchNotificationDeliveries();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load notification delivery records.');
    } else {
      setRecords(res.data ?? []);
    }
    setLoading(false);
  }, [configured, restricted]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  if (restricted) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Notification Delivery Records
        </h1>
        <EmptyBlueprintState
          icon={ShieldOff}
          title="Restricted to administrators"
          description="Delivery audit logs are accessible only to university administrators (campus-scoped) and super administrators."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Notification Delivery Records
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Masked delivery audit log for SMS, push, and email emergency notifications.
          </p>
        </div>

        <Button size="sm" variant="secondary" disabled={loading} onClick={loadRecords}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Notification relay records not connected"
          description="Once SMS/push gateways and Supabase are active, masked delivery statuses (queued, sent, delivered, failed) will log to public.notification_deliveries."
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
      ) : records.length === 0 ? (
        <EmptyBlueprintState
          icon={Bell}
          title="No delivery records logged"
          description="Only real gateway dispatch records appear here. Recipient phone numbers and emails are masked for privacy."
          meta="Source table: public.notification_deliveries"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
              <tr>
                <th className="px-5 py-3.5">Channel</th>
                <th className="px-5 py-3.5">Recipient Role</th>
                <th className="px-5 py-3.5">Masked Destination</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {records.map((rec) => (
                <tr key={rec.id}>
                  <td className="px-5 py-3.5 font-mono text-xs uppercase text-[#17233A]">
                    {rec.channel}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#4B5B73]">{rec.recipientRole}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#4B5B73]">
                    {rec.recipientMasked}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium capitalize text-[#17233A]">
                    {rec.deliveryStatus}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                    {new Date(rec.createdAt).toLocaleString()}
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
