import { useCallback, useEffect, useState } from 'react';
import { MapPin, RefreshCw, Shield } from 'lucide-react';
import {
  adminService,
  type ActiveEmergencyLocation,
} from '../../services/admin/adminService';
import {
  ALERT_STATUS_LABELS,
  ALERT_TYPE_LABELS,
} from '../../services/student/studentDashboardService';
import { Button } from '../../components/shared/Button';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function AdminMapPage() {
  const configured = adminService.isConfigured();
  const [locations, setLocations] = useState<ActiveEmergencyLocation[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const loadLocations = useCallback(async () => {
    if (!configured) {
      setLocations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await adminService.fetchActiveEmergencyLocations();
    if (!res.ok) {
      setError(res.error ?? 'Unable to load active emergency coordinates.');
    } else {
      setLocations(res.data ?? []);
    }
    setLoading(false);
  }, [configured]);

  useEffect(() => {
    void loadLocations();
  }, [loadLocations]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
            Emergency Location Map
          </h1>
          <p className="mt-1 text-sm text-[#4B5B73]">
            Restricted operational view sourced strictly from <code className="font-mono text-xs text-[#185ADB]">active_emergency_locations</code>.
          </p>
        </div>

        <Button size="sm" variant="secondary" disabled={loading} onClick={loadLocations}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Explicit location privacy guarantee */}
      <div className="flex items-start gap-3 rounded-xl border border-[#D3E3FD] bg-[#EAF2FF] p-4 text-sm text-[#17233A]">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#185ADB]" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold">Student location privacy enforced on backend:</span>{' '}
          This view never exposes private <code className="font-mono text-xs">location_share_sessions</code> or coordinates from resolved incidents. Only active emergency alerts inside your authorised institution appear here.
        </p>
      </div>

      {!configured && (
        <IntegrationNotice
          title="Mapping provider & Supabase not connected"
          description="Connect Supabase to read active emergency alert coordinates, and optionally configure MAPS_API_KEY in a future phase to render interactive street tiles."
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
        <div className="h-72 animate-pulse rounded-xl border border-[#E2E8F0] bg-white" />
      ) : locations.length === 0 ? (
        <EmptyBlueprintState
          icon={MapPin}
          title="No active emergency coordinates"
          description="There are no unresolved alerts with attached GPS coordinates inside your authorised university scope."
          meta="Source view: public.active_emergency_locations · security_invoker = true"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Coordinate Viewport Blueprint */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-6 lg:col-span-7 min-h-[340px]">
            <div className="w-full max-w-md space-y-3">
              <p className="text-xs font-medium text-[#64748B]">
                Active WGS84 Coordinates (Map tile provider pending)
              </p>
              {locations.map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#F6C8CC] bg-white px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#17233A]">
                      {ALERT_TYPE_LABELS[loc.alertType]}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {ALERT_STATUS_LABELS[loc.status]}
                    </p>
                  </div>
                  <code className="font-mono text-xs text-[#C92A35] tabular-nums">
                    {loc.latitude.toFixed(5)}, {loc.longitude.toFixed(5)}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <h2 className="text-sm font-semibold text-[#17233A]">
              Active location records ({locations.length})
            </h2>
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#17233A]">
                    {ALERT_TYPE_LABELS[loc.alertType]}
                  </span>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    {new Date(loc.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4B5B73]">
                  {loc.note || 'No student note attached.'}
                </p>
                <p className="mt-2 font-mono text-xs text-[#64748B] tabular-nums">
                  Accuracy: {loc.accuracyMeters ? `±${Math.round(loc.accuracyMeters)}m` : 'Unavailable'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
