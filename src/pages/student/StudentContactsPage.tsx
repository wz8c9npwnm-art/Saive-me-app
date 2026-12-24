import { Users } from 'lucide-react';
import { EmptyBlueprintState } from '../../components/shared/EmptyBlueprintState';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

export function StudentContactsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
          Trusted Contacts
        </h1>
        <p className="mt-1 text-sm text-[#4B5B73]">
          Prioritised personal safety circle notified during alerts or location shares.
        </p>
      </div>

      <IntegrationNotice
        title="Contact storage is not connected"
        description="Adding, verifying, and reordering trusted contacts requires Supabase PostgreSQL (public.trusted_contacts) and an active authenticated student session."
      />

      <EmptyBlueprintState
        icon={Users}
        title="No trusted contacts configured"
        description="Students will store up to five prioritised contacts with independent toggles for emergency SOS notifications and temporary location sharing."
        meta="Planned table: public.trusted_contacts · Max 5 contacts per student"
      />

      <section className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#17233A]">
            Planned contact schema fields
          </h2>
        </div>
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
            <tr>
              <th className="px-6 py-3">Column</th>
              <th className="px-6 py-3">Type</th>
              <th className="px-6 py-3">Purpose</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-[#4B5B73]">
            <tr>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs text-[#17233A]">full_name</td>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs">text</td>
              <td className="px-6 py-3">Contact display name</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs text-[#17233A]">relationship</td>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs">text</td>
              <td className="px-6 py-3">Parent, guardian, sibling, or roommate</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs text-[#17233A]">phone_number</td>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs">text</td>
              <td className="px-6 py-3">Nigerian or international SMS relay destination</td>
            </tr>
            <tr>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs text-[#17233A]">priority_order</td>
              <td className="px-6 py-3 font-[var(--font-mono)] text-xs">smallint (1–5)</td>
              <td className="px-6 py-3">Escalation sequence order</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
