import type { AppRoute } from '../../app/routes';
import { Button } from '../../components/shared/Button';
import { SectionHeader } from '../../components/shared/SectionHeader';

interface CampusesPageProps {
  onNavigate: (route: AppRoute) => void;
}

const INSTITUTION_TYPES = [
  {
    type: 'Federal & State Universities',
    detail:
      'Multi-faculty campuses with hostel complexes, satellite gates, evening study spaces, and dedicated campus security divisions.',
  },
  {
    type: 'Polytechnics & Monotechnics',
    detail:
      'Technical and vocational institutions with active evening workshops and surrounding off-campus student housing.',
  },
  {
    type: 'Colleges of Education',
    detail:
      'Student communities spanning main campuses, teaching practice locations, and daily commuter routes.',
  },
];

const COLLABORATION_PRINCIPLES = [
  {
    index: '01',
    title: 'Respect for institutional autonomy',
    detail:
      'We do not claim endorsements or partnerships with any university, polytechnic, or college unless a formal agreement is in place.',
  },
  {
    index: '02',
    title: 'Verified local contacts only',
    detail:
      'Any emergency desk numbers or campus safety guidance shared with students should come directly from official institutional authorities.',
  },
  {
    index: '03',
    title: 'Transparent stakeholder alignment',
    detail:
      'Meaningful campus safety work brings together student affairs, security divisions, management, and student union voices.',
  },
];

export function CampusesPage({ onNavigate }: CampusesPageProps) {
  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="For Universities & Colleges"
          title="Built with Nigerian tertiary campus communities in mind."
          description="sAIve me welcomes informational conversations with universities, polytechnics, and colleges of education. We do not list or claim any existing institutional partnerships prior to formal agreement."
        />

        <div className="mt-12 grid grid-cols-1 gap-12 border-t border-[#E2E8F0] pt-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-base font-semibold text-[#17233A]">
              Institutions we focus on
            </h2>
            <div className="mt-4 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {INSTITUTION_TYPES.map((item) => (
                <div key={item.type} className="py-5">
                  <h3 className="text-base font-semibold text-[#17233A]">
                    {item.type}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="text-base font-semibold text-[#17233A]">
              How we approach collaboration
            </h2>
            <div className="mt-4 space-y-5">
              {COLLABORATION_PRINCIPLES.map((item) => (
                <div
                  key={item.index}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F7F9FC] p-5"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="font-mono text-xs font-medium text-[#185ADB] tabular-nums pt-0.5">
                      {item.index}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#17233A]">
                        {item.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-[#E2E8F0] bg-white p-6">
              <h3 className="text-sm font-semibold text-[#17233A]">
                Interested in a conversation?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                Visit our contact page for general guidance on reaching out and reviewing our privacy statement.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button onClick={() => onNavigate('/contact')}>Contact Us</Button>
                <Button variant="secondary" onClick={() => onNavigate('/about')}>
                  About sAIve me
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
