import { getIntegrationInventory } from '../../services/backend/apiClient';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

const SCHEMA_TABLES = [
  'public.institutions',
  'public.profiles',
  'public.trusted_contacts',
  'public.emergency_alerts',
  'public.location_share_sessions',
  'public.safe_zones',
  'public.safety_resources',
  'public.notification_deliveries',
  'public.aria_conversations',
  'public.aria_messages',
  'public.role_audit_log',
  'public.admin_audit_log',
  'view: active_emergency_locations',
];

const STATE_LABEL: Record<string, string> = {
  configured: 'Env detected',
  unconfigured: 'Not configured',
  planned: 'Planned phase',
};

export function AdminIntegrationsPage() {
  const inventory = getIntegrationInventory();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Integrations &amp; Supabase Readiness
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Honest environment readiness checklist without simulated connections.
        </p>
      </div>

      <IntegrationNotice
        title="Ready for Supabase project connection"
        description="Supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment, then apply src/services/supabase/schema.sql to enable database tables and Row Level Security."
      />

      <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
            <tr>
              <th className="px-5 py-3.5">Integration</th>
              <th className="px-5 py-3.5">Layer</th>
              <th className="px-5 py-3.5">Required Environment Keys</th>
              <th className="px-5 py-3.5">Current State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {inventory.map((item) => (
              <tr key={item.id}>
                <td className="px-5 py-4 align-top">
                  <p className="font-semibold text-[#17233A]">{item.name}</p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#4B5B73]">
                    {item.purpose}
                  </p>
                </td>
                <td className="px-5 py-4 align-top text-xs text-[#4B5B73] whitespace-nowrap">
                  {item.layer}
                </td>
                <td className="px-5 py-4 align-top">
                  <div className="flex flex-col gap-1">
                    {item.envKeys.map((key) => (
                      <code
                        key={key}
                        className="font-[var(--font-mono)] text-xs text-[#185ADB]"
                      >
                        {key}
                      </code>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-4 align-top text-xs font-medium text-[#17233A] whitespace-nowrap">
                  {STATE_LABEL[item.state]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-base font-semibold text-[#17233A]">
          Prepared PostgreSQL schema blueprint
        </h2>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Defined in <code className="font-[var(--font-mono)] text-xs text-[#185ADB]">src/services/supabase/schema.sql</code> and mirrored in <code className="font-[var(--font-mono)] text-xs text-[#185ADB]">database.types.ts</code>.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {SCHEMA_TABLES.map((table) => (
            <div
              key={table}
              className="rounded-lg border border-[#E2E8F0] bg-[#F7F9FC] px-3.5 py-2.5 font-[var(--font-mono)] text-xs text-[#17233A]"
            >
              {table}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
