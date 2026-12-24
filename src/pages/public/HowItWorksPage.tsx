import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface HowItWorksPageProps {
  onNavigate: (route: AppRoute) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Listening to campus realities',
    body: 'Every tertiary institution has its own layout, lecture hours, hostel zones, and transport routes. We prioritise understanding those local realities before proposing any safety workflow.',
  },
  {
    number: '02',
    title: 'Encouraging everyday preparedness',
    body: 'Personal safety begins before an urgent moment—saving official campus security contacts, planning lit evening routes, and letting trusted friends or family know when travelling late.',
  },
  {
    number: '03',
    title: 'Collaborating with institutional stakeholders',
    body: 'We aim to work alongside student affairs divisions, campus security personnel, and student representatives so any future rollout reflects clear accountability and consent.',
  },
  {
    number: '04',
    title: 'Keeping official emergency lines front and centre',
    body: 'No website or digital tool replaces trained emergency responders. In Nigeria, always dial 112 or go directly to the nearest campus security post when urgent assistance is needed.',
  },
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Our Approach"
          title="How sAIve me approaches personal safety for students."
          description="A grounded, people-first philosophy built around awareness, institutional collaboration, and official emergency channels."
        />

        <ol className="mt-14 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
          {STEPS.map((step) => (
            <li
              key={step.number}
              className="grid grid-cols-1 gap-4 py-9 sm:grid-cols-12 sm:gap-8"
            >
              <div className="sm:col-span-2">
                <span className="font-mono text-sm font-medium text-[#185ADB] tabular-nums">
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
          <Button onClick={() => onNavigate('/universities')}>
            Universities Overview
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('/contact')}>
            Contact Us
          </Button>
        </div>
      </div>
    </div>
  );
}
