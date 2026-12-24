import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface PlatformPageProps {
  onNavigate: (route: AppRoute) => void;
}

const ARCHITECTURE_DOMAINS = [
  {
    index: '01',
    name: 'Public Website',
    directory: 'src/pages/public',
    status: 'Interface Complete',
    summary:
      'Editorial marketing site, campus deployment overview, safety methodology, and institution inquiry workflow.',
  },
  {
    index: '02',
    name: 'Student Portal',
    directory: 'src/pages/student',
    status: 'Structure Ready',
    summary:
      'Personal safety overview, emergency SOS flow specification, trusted contacts, opt-in location sharing, ARIA shell, and account settings.',
  },
  {
    index: '03',
    name: 'Administration Portal',
    directory: 'src/pages/admin',
    status: 'Structure Ready',
    summary:
      'Incident queue triage layout, institution & safe-zone directory, role-based user access structure, ARIA policy blueprint, and integration readiness.',
  },
  {
    index: '04',
    name: 'Authentication Layer',
    directory: 'src/services/auth',
    status: 'Awaiting Supabase',
    summary:
      'Typed sign-in and registration interface prepared for Supabase Auth with student, responder, campus admin, and super admin roles.',
  },
  {
    index: '05',
    name: 'Backend & Supabase Layer',
    directory: 'src/services/supabase',
    status: 'Schema Prepared',
    summary:
      'Lazy client initialization, full TypeScript Database interface, and PostgreSQL schema migration blueprint with Row Level Security.',
  },
  {
    index: '06',
    name: 'AI & Emergency Services',
    directory: 'src/services/ai · src/services/emergency',
    status: 'Contracts Prepared',
    summary:
      'Strict service interfaces for server-side OpenAI ARIA requests and emergency alert dispatch without mock claims.',
  },
];

export function PlatformPage({ onNavigate }: PlatformPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Platform Architecture"
          title="One cohesive codebase separated into clear product and security layers."
          description="sAIve me isolates public content, authenticated student workflows, institutional operations, and sensitive backend integrations so teams can iterate safely and scale to multiple campuses."
        />

        <div className="mt-12 overflow-x-auto rounded-2xl border border-[#E2E8F0]">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-[#F7F9FC] text-xs font-semibold text-[#4B5B73]">
              <tr>
                <th className="px-5 py-3.5">Layer</th>
                <th className="px-5 py-3.5">Module Path</th>
                <th className="px-5 py-3.5">Phase 1 State</th>
                <th className="px-5 py-3.5">Responsibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {ARCHITECTURE_DOMAINS.map((item) => (
                <tr key={item.index} className="hover:bg-[#F7F9FC] transition-colors">
                  <td className="px-5 py-4 align-top">
                    <span className="font-[var(--font-mono)] text-xs text-[#64748B] tabular-nums">
                      {item.index}
                    </span>
                    <div className="mt-1 font-semibold text-[#17233A]">{item.name}</div>
                  </td>
                  <td className="px-5 py-4 align-top font-[var(--font-mono)] text-xs text-[#185ADB]">
                    {item.directory}
                  </td>
                  <td className="px-5 py-4 align-top text-xs font-medium text-[#4B5B73] whitespace-nowrap">
                    {item.status}
                  </td>
                  <td className="px-5 py-4 align-top text-[#4B5B73] leading-relaxed">
                    {item.summary}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E2E8F0] pt-12 md:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-[#17233A]">
              Security before convenience
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              OpenAI API keys and Supabase service-role credentials stay strictly server-side. Client bundles only receive public keys prefixed with VITE_.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#17233A]">
              Honest integration states
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              Every disconnected module renders explicit empty states rather than fabricated alerts, mock GPS coordinates, or simulated AI responses.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#17233A]">
              Ready for staged rollout
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
              Teams can enable Supabase Auth first, then trusted contacts and location sharing, followed by SMS dispatch and server-side ARIA.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Button onClick={() => onNavigate('/admin/integrations')}>
            View Integration Readiness
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('/features')}>
            Explore Features
          </Button>
        </div>
      </div>
    </div>
  );
}
