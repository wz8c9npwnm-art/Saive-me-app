import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

const PRINCIPLES = [
  {
    title: 'Student-controlled privacy',
    description:
      'Location sharing is strictly opt-in, time-boxed, and revocable by the student. Background surveillance without consent is incompatible with sAIve me.',
  },
  {
    title: 'Honesty over illusion',
    description:
      'A personal safety product must never pretend an alert was sent or imply an AI model is connected when infrastructure is offline. Every error and state must be transparent.',
  },
  {
    title: 'Human response first',
    description:
      'ARIA supports prevention, situational clarity, and preparation. Active emergencies must always escalate toward trusted humans, campus security, and official responders.',
  },
  {
    title: 'Built for Nigerian context',
    description:
      'Designed with lightweight page loads, accessible contrast, and clear mobile navigation suited for diverse devices and campus connectivity conditions.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="About sAIve me"
          title="Serious personal safety engineering grounded in trust and clarity."
          description="sAIve me is built from the ground up to give students in Nigerian tertiary institutions reliable emergency workflows, structured campus coordination, and calm guidance."
        />

        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#E2E8F0] pt-12 md:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <div key={principle.title}>
              <h2 className="text-lg font-semibold text-[#17233A]">
                {principle.title}
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5B73]">
                {principle.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-8">
          <h3 className="text-lg font-semibold text-[#17233A]">
            Planned technology stack
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            Frontend built with React, TypeScript, and Tailwind CSS. Backend database and authentication prepared for Supabase (PostgreSQL with Row Level Security). ARIA guidance planned via server-side OpenAI API integration, version-controlled on GitHub.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => onNavigate('/register')}>Student Registration</Button>
            <Button variant="secondary" onClick={() => onNavigate('/universities')}>
              Universities &amp; Pilots
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
