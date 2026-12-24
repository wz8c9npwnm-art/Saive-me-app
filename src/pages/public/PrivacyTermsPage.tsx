import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface PrivacyTermsPageProps {
  onNavigate: (route: AppRoute) => void;
}

const SECTIONS = [
  {
    title: 'Informational website scope',
    body: 'This website is provided strictly for general informational purposes about sAIve me. It does not offer user registration, login accounts, live tracking, or emergency dispatch services.',
  },
  {
    title: 'No personal data collection',
    body: 'We do not request or collect student names, email addresses, phone numbers, matriculation numbers, passwords, or location data through this website.',
  },
  {
    title: 'No fabricated partnerships or claims',
    body: 'sAIve me does not claim formal affiliations, endorsements, or active partnerships with any tertiary institution prior to confirmed agreements.',
  },
  {
    title: 'Emergency limitation notice',
    body: 'This website cannot receive emergency alerts or contact responders on your behalf. In any active emergency in Nigeria, call 112 or reach your campus security unit directly.',
  },
];

export function PrivacyTermsPage({ onNavigate }: PrivacyTermsPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Privacy & Terms"
          title="Privacy Policy & Terms of Use"
          description="Plain-language summary of how this informational website operates and its emergency limitations."
        />

        <div className="mt-12 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
          {SECTIONS.map((section) => (
            <section key={section.title} className="py-6">
              <h2 className="text-base font-semibold text-[#17233A]">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={() => onNavigate('/')}>Back to Home</Button>
          <Button variant="secondary" onClick={() => onNavigate('/contact')}>
            Emergency &amp; Contact Info
          </Button>
        </div>
      </div>
    </div>
  );
}
