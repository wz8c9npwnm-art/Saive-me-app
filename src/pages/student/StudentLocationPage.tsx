import { MapPin } from 'lucide-react';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function StudentLocationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Location Sharing
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Opt-in, time-boxed coordinate sharing owned strictly by the student.
        </p>
      </div>

      <IntegrationNotice
        title="Geolocation sessions are not active"
        description="Browser geolocation capture, revocable share tokens, and mapping providers will be enabled in Phase 3 after Supabase is configured. No coordinates are tracked or stored."
      />

      <EmptyBlueprintState
        icon={MapPin}
        title="No active location share session"
        description="Once connected, students will choose an expiry window (15 minutes, 1 hour, or until arrival), select verified trusted contacts, and revoke sharing at any moment."
        meta="Planned table: public.location_share_sessions · RLS owner-only"
      />

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#17233A]">
          Designed privacy controls
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-semibold text-[#17233A]">Explicit consent</p>
            <p className="mt-1 text-[#4B5B73]">
              Location updates only run while an active session created by the student is open.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#17233A]">Hashed share tokens</p>
            <p className="mt-1 text-[#4B5B73]">
              Temporary links store only a cryptographic token hash in PostgreSQL to prevent leakage.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#17233A]">Automatic expiry</p>
            <p className="mt-1 text-[#4B5B73]">
              Sessions expire automatically after their selected duration without leaving tracking open.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
