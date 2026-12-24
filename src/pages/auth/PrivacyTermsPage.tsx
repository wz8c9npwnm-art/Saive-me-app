import type { AppRoute } from '../../app/routes';
import { PRIVACY_POLICY_VERSION } from '../../types/domain';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface PrivacyTermsPageProps {
  onNavigate: (route: AppRoute) => void;
}

const SECTIONS = [
  {
    title: 'Data minimisation',
    body: 'We collect only the information required to create a student safety account: full name, email address, phone number, tertiary institution, department, optional student identification number (only when required by an institution), and one emergency contact.',
  },
  {
    title: 'Password security',
    body: 'sAIve me never stores plaintext passwords. Account credentials are hashed and managed solely by Supabase Authentication.',
  },
  {
    title: 'Location privacy and consent',
    body: 'Location sharing permission is strictly optional and disabled by default. sAIve me never collects background location during sign-up. Database rules block creation of any location-sharing session unless explicit student consent is recorded, and every session expires automatically or can be revoked immediately.',
  },
  {
    title: 'Role-based access & accountability',
    body: 'New registrations are always assigned the student role on the database backend. University administrators, security personnel, and super administrators can only be granted elevated roles by an authorised backend operation or super administrator, with changes recorded in an audit log.',
  },
  {
    title: 'Emergency limitation notice',
    body: 'Until live dispatch gateways and campus partnerships are activated, sAIve me cannot guarantee emergency response or replace official emergency services. In an active emergency in Nigeria, call 112 or contact your campus security unit directly.',
  },
];

export function PrivacyTermsPage({ onNavigate }: PrivacyTermsPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow={`Policy Version ${PRIVACY_POLICY_VERSION}`}
          title="Privacy Policy & Terms of Use"
          description="Plain-language summary of how sAIve me protects student information, consent choices, and location privacy."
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
          <Button onClick={() => onNavigate('/register')}>
            Return to Student Registration
          </Button>
          <Button variant="secondary" onClick={() => onNavigate('/contact')}>
            Ask a Privacy Question
          </Button>
        </div>
      </div>
    </div>
  );
}
