import { useState } from 'react';
import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface FeaturesPageProps {
  onNavigate: (route: AppRoute) => void;
}

type FeatureScope = 'all' | 'student' | 'aria' | 'admin';

const FEATURES: ReadonlyArray<{
  scope: Exclude<FeatureScope, 'all'>;
  phase: string;
  title: string;
  description: string;
}> = [
  {
    scope: 'student',
    phase: 'Phase 2 · Supabase',
    title: 'Emergency SOS Trigger Workflow',
    description:
      'Deliberate two-step emergency trigger reducing accidental activations while capturing alert category, optional note, and consent-based location snapshot.',
  },
  {
    scope: 'student',
    phase: 'Phase 2 · Supabase',
    title: 'Trusted Contacts Directory',
    description:
      'Students maintain up to five prioritised contacts (family, hostel roommate, guardian) with independent controls for SOS alerts and location sharing.',
  },
  {
    scope: 'student',
    phase: 'Phase 3 · Geolocation',
    title: 'Time-Boxed Location Sharing',
    description:
      'Opt-in location sessions with explicit expiry windows and instant revocation so students remain in control of who can view their coordinates.',
  },
  {
    scope: 'aria',
    phase: 'Phase 4 · OpenAI API',
    title: 'ARIA Personal Safety Guidance',
    description:
      'Server-side AI assistant providing practical safety planning, late-night commute recommendations, and calm checklists tailored to campus life.',
  },
  {
    scope: 'aria',
    phase: 'Phase 4 · Governance',
    title: 'Safety Guardrails & Escalation Prompts',
    description:
      'ARIA is instructed to clearly recommend direct human emergency assistance when imminent danger is described rather than replacing responders.',
  },
  {
    scope: 'admin',
    phase: 'Phase 2 · Supabase RLS',
    title: 'Institutional Incident Queue',
    description:
      'Campus-scoped queue allowing authorised security officers to acknowledge, coordinate, and close alerts within their own institution only.',
  },
  {
    scope: 'admin',
    phase: 'Phase 3 · Directory',
    title: 'Verified Campus Safe Zones',
    description:
      'Structured registry of campus security posts, 24-hour gates, health centres, and well-lit pedestrian corridors maintained per campus.',
  },
  {
    scope: 'admin',
    phase: 'Phase 2 · RBAC',
    title: 'Role & Access Governance',
    description:
      'Clear separation between student, responder, campus_admin, and super_admin permissions enforced at the PostgreSQL Row Level Security layer.',
  },
];

const FILTERS: ReadonlyArray<{ id: FeatureScope; label: string }> = [
  { id: 'all', label: 'All Capabilities' },
  { id: 'student', label: 'Student Safety' },
  { id: 'aria', label: 'ARIA Assistant' },
  { id: 'admin', label: 'Campus Admin' },
];

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  const [filter, setFilter] = useState<FeatureScope>('all');

  const visible =
    filter === 'all'
      ? FEATURES
      : FEATURES.filter((item) => item.scope === filter);

  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow="Planned Capabilities"
            title="Focused tools for prevention, assistance, and response."
            description="Filter capabilities across the student application, ARIA safety assistant, and institutional admin portal."
          />

          <div
            role="tablist"
            aria-label="Filter capabilities"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F5F9] p-1 shrink-0"
          >
            {FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-white text-[#17233A] shadow-sm'
                      : 'text-[#4B5B73] hover:text-[#17233A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {visible.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-7 hover:border-[#CBD5E1] transition-colors"
            >
              <p className="text-xs font-medium text-[#64748B]">{feature.phase}</p>
              <h3 className="mt-2 text-lg font-semibold text-[#17233A]">
                {feature.title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5B73]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 border-t border-[#E2E8F0] pt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#4B5B73]">
            All backend features listed above are scheduled for integration after Supabase and OpenAI configuration.
          </p>
          <Button onClick={() => onNavigate('/register')}>Student Registration</Button>
        </div>
      </div>
    </div>
  );
}
