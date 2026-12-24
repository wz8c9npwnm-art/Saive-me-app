import { useState, type FormEvent } from 'react';
import { Button } from '../../components/shared/Button';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';
import { SectionHeader } from '../../components/shared/SectionHeader';

const INSTITUTION_TYPES = [
  {
    type: 'Federal & State Universities',
    detail:
      'Multi-faculty campuses with hostel complexes, satellite gates, and dedicated campus security divisions.',
  },
  {
    type: 'Polytechnics & Monotechnics',
    detail:
      'Technical and vocational institutions requiring coordinated evening workshop safety and off-campus transit alerts.',
  },
  {
    type: 'Colleges of Education',
    detail:
      'Student teacher communities spanning main campuses, teaching practice zones, and surrounding hostels.',
  },
];

const PILOT_READINESS = [
  {
    index: '01',
    title: 'Isolated institution data boundary',
    detail:
      'Student profiles, alerts, and safe zones are scoped to each institution via Supabase PostgreSQL Row Level Security.',
  },
  {
    index: '02',
    title: 'Authorised campus security directory',
    detail:
      'Administrators maintain verified emergency desk phone numbers, gates, health centres, and well-lit walkways.',
  },
  {
    index: '03',
    title: 'Transparent rollout before live dispatch',
    detail:
      'No campus alert routing goes live until institutional stakeholders sign off on responder workflows and SMS relays.',
  },
];

export function CampusesPage() {
  const [institution, setInstitution] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Campus Security / Student Affairs');
  const [error, setError] = useState<string | null>(null);
  const [validatedPreview, setValidatedPreview] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setValidatedPreview(false);

    if (!institution.trim() || !contactName.trim() || !email.trim()) {
      setError('Please complete institution name, contact name, and email address.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid institutional email address.');
      return;
    }

    setValidatedPreview(true);
  };

  return (
    <div className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeader
              eyebrow="For Universities & Colleges"
              title="Built to adapt to Nigerian tertiary campus environments."
              description="sAIve me is open to pilot discussions with universities, polytechnics, and colleges of education. We do not list or claim any existing institutional partnerships prior to formal agreement."
            />

            <div className="mt-10 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
              {INSTITUTION_TYPES.map((item) => (
                <div key={item.type} className="py-5">
                  <h2 className="text-base font-semibold text-[#17233A]">
                    {item.type}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 space-y-5">
              <h2 className="text-base font-semibold text-[#17233A]">
                How campus collaboration is structured
              </h2>
              <div className="space-y-4">
                {PILOT_READINESS.map((item) => (
                  <div key={item.index} className="flex items-start gap-4">
                    <span className="font-mono text-xs font-medium text-[#185ADB] tabular-nums pt-0.5">
                      {item.index}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#17233A]">{item.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#4B5B73]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-7 sm:p-8">
              <h2 className="text-xl font-bold text-[#17233A]">
                University partnership inquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5B73]">
                Preview of the institutional onboarding inquiry form with client-side validation.
              </p>

              <div className="mt-5">
                <IntegrationNotice
                  title="Form backend not connected"
                  description="Submissions are validated locally only and are not transmitted or stored until Supabase is connected."
                />
              </div>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="inst-name"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Institution name
                  </label>
                  <input
                    id="inst-name"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Enter university, polytechnic, or college name"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inst-email"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Institutional email
                  </label>
                  <input
                    id="inst-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.edu.ng"
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inst-role"
                    className="block text-sm font-medium text-[#17233A]"
                  >
                    Department or role
                  </label>
                  <select
                    id="inst-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] focus:border-[#185ADB] focus:outline-none"
                  >
                    <option>Campus Security / Student Affairs</option>
                    <option>University Management / ICT</option>
                    <option>Student Union / Safety Committee</option>
                    <option>Research or Safety Partner</option>
                  </select>
                </div>

                {error && (
                  <p role="alert" className="text-sm font-medium text-[#C92A35]">
                    {error}
                  </p>
                )}

                {validatedPreview && (
                  <p
                    role="status"
                    className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#17233A]"
                  >
                    Input validation passed for <span className="font-semibold">{institution}</span>. No inquiry was sent because the backend database is not connected yet.
                  </p>
                )}

                <Button type="submit" className="w-full">
                  Validate Inquiry Form
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
