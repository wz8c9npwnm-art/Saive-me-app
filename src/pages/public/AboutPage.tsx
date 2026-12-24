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
      'Personal safety efforts should always respect student autonomy, dignity, and informed consent. This website does not collect personal account information.',
  },
  {
    title: 'Honesty and transparency',
    description:
      'We communicate plainly about what sAIve me provides today. We never fabricate institutional partnerships, testimonials, awards, or statistics.',
  },
  {
    title: 'Human response first',
    description:
      'Digital tools should encourage timely connection with trusted friends, family, campus security, and official emergency responders—never replace them.',
  },
  {
    title: 'Built for Nigerian campus life',
    description:
      'Designed around the real routines, lecture schedules, hostel environments, and everyday mobility needs of students across Nigeria.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="About sAIve me"
          title="Personal safety built on trust, clarity, and respect for students."
          description="sAIve me is focused on helping students in Nigerian tertiary institutions think clearly about everyday safety, campus awareness, and staying connected with people they trust."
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
            Our focus
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
            This website serves solely as an informational overview of sAIve me. It does not offer account registration or live emergency response services. In any urgent situation in Nigeria, please call 112 or reach your campus security unit directly.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => onNavigate('/universities')}>
              Universities Overview
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('/contact')}>
              Contact Information
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
