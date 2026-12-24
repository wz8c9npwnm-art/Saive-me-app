import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface HowItWorksPageProps {
  onNavigate: (route: AppRoute) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Institution onboarding & safe zones',
    body: 'A campus administrator registers the institution in Supabase, verifies official emergency contact lines, maps key safe zones (gates, security posts, health centres), and authorises responder accounts.',
  },
  {
    number: '02',
    title: 'Student profile & trusted contacts setup',
    body: 'Students sign in with their verified email, link their campus affiliation, and add up to five trusted contacts with granular permissions for SOS notifications and location sharing.',
  },
  {
    number: '03',
    title: 'Proactive safety guidance with ARIA',
    body: 'Before heading out for evening lectures, study groups, or off-campus transit, students can request concise personal safety checklists and route awareness tips through the server-side ARIA endpoint.',
  },
  {
    number: '04',
    title: 'Opt-in location sharing & emergency escalation',
    body: 'During higher-risk commutes, students activate a time-boxed share session. In an emergency, the two-step SOS trigger creates an alert record, relays notices via SMS/push once configured, and queues the event for campus responders.',
  },
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="End-to-End Flow"
          title="How sAIve me connects students, contacts, and campus responders."
          description="This sequence describes the planned operational lifecycle once Supabase authentication, database storage, notification relays, and ARIA server endpoints are enabled."
        />

        <ol className="mt-14 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="grid grid-cols-1 gap-4 py-9 sm:grid-cols-12 sm:gap-8"
            >
              <div className="sm:col-span-2">
                <span className="font-[var(--font-mono)] text-sm font-medium text-[#185ADB] tabular-nums">
                  {step.number}
                </span>
              </div>
              <div className="sm:col-span-10">
                <h2 className="text-xl font-bold text-[#17233A]">{step.title}</h2>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#4B5B73]">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex flex-wrap items-center gap-3">
          <Button onClick={() => onNavigate('/register')}>
            Register as a Student
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('/universities')}>
            Universities &amp; Pilots
          </Button>
        </div>
      </div>
    </div>
  );
}
