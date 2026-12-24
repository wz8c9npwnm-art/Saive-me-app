import { useState, type FormEvent } from 'react';
import { ArrowRight, ChevronDown, ShieldAlert, MapPin, Users, Sparkles } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { BRAND_ASSETS } from '../../config/assets';
import { Button } from '../../components/shared/Button';
import { ImageWithFallback } from '../../components/shared/ImageWithFallback';
import { SectionHeader } from '../../components/shared/SectionHeader';
import { IntegrationNotice } from '../../components/shared/IntegrationNotice';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const SAFETY_PROBLEMS = [
  {
    index: '01',
    title: 'Fragmented emergency communication',
    description:
      'When a student feels unsafe after late lectures or during transit, calling multiple family members and searching for campus security numbers costs critical time.',
  },
  {
    index: '02',
    title: 'Limited visibility during late commutes',
    description:
      'Students walking between libraries, lecture theatres, hostels, and off-campus housing often lack a simple, time-limited way to keep trusted contacts informed.',
  },
  {
    index: '03',
    title: 'Inconsistent access to practical guidance',
    description:
      'In stressful moments, students need calm, actionable steps on who to contact, where safe campus posts are located, and how to reduce risk before travelling.',
  },
];

const SOLUTION_PILLARS = [
  {
    label: 'Personal Safety',
    title: 'Consent-based preparation & location sharing',
    description:
      'Maintain verified trusted contacts and initiate temporary, revocable location share sessions whenever you choose.',
  },
  {
    label: 'Emergency Response',
    title: 'Structured SOS & campus coordination',
    description:
      'Deliberate alert workflows designed to notify prioritised contacts and route incidents to authorised institutional responders.',
  },
  {
    label: 'AI Assistance',
    title: 'Calm guidance powered by ARIA',
    description:
      'Accessible safety planning checklists, route awareness reminders, and clear escalation prompts when human help is needed.',
  },
];

const MAIN_FEATURES = [
  {
    icon: ShieldAlert,
    title: 'Two-Step Emergency SOS',
    phase: 'Planned Phase 2',
    description:
      'Reduces accidental triggers while capturing alert category, optional landmark note, and consent-based location details.',
    emergency: true,
  },
  {
    icon: MapPin,
    title: 'Time-Boxed Location Sharing',
    phase: 'Planned Phase 3',
    description:
      'Share opt-in live updates for a fixed window with automatic expiry and instant revocation controlled by the student.',
  },
  {
    icon: Users,
    title: 'Trusted Contacts Circle',
    phase: 'Planned Phase 2',
    description:
      'Keep up to five prioritised family, guardian, or roommate contacts with independent notification permissions.',
  },
  {
    icon: Sparkles,
    title: 'ARIA Safety Assistant',
    phase: 'Planned Phase 4',
    description:
      'Server-side OpenAI guidance delivering clear, context-aware personal safety advice tailored to campus routines.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Institution setup',
    description:
      'Participating campuses configure official security contacts, safe zones, and verified responder roles.',
  },
  {
    number: '02',
    title: 'Student onboarding',
    description:
      'Students register, confirm their tertiary institution, and add trusted contacts with privacy preferences.',
  },
  {
    number: '03',
    title: 'Everyday guidance & check-ins',
    description:
      'Use ARIA for commute preparation and start time-boxed location shares for evening movements.',
  },
  {
    number: '04',
    title: 'Rapid emergency escalation',
    description:
      'Trigger a structured alert designed to notify trusted contacts and campus responders once dispatch relays are connected.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Is sAIve me live for emergencies right now?',
    answer:
      'No. This build establishes the public website, design system, student portal structure, administration portal structure, and Supabase schema preparation. Emergency dispatch, SMS alerts, and ARIA AI responses are not connected yet. In an active emergency in Nigeria, call 112 or your campus security unit directly.',
  },
  {
    question: 'Which institutions is sAIve me designed for?',
    answer:
      'sAIve me is built primarily for students in Nigerian tertiary institutions, including federal and state universities, polytechnics, and colleges of education. The platform does not currently claim official partnerships with any institution.',
  },
  {
    question: 'How does sAIve me handle student privacy and location data?',
    answer:
      'Location sharing is designed to be strictly opt-in, time-boxed, and revocable by the student. Database access rules use PostgreSQL Row Level Security so each student owns their contacts, location sessions, and ARIA conversations.',
  },
  {
    question: 'Does ARIA replace campus security or emergency services?',
    answer:
      'No. ARIA is a personal safety guidance assistant planned to run via a protected server-side OpenAI API endpoint. Whenever an immediate threat is described, ARIA is designed to instruct the student to reach trusted humans, campus security, or official emergency responders.',
  },
  {
    question: 'How can a university or student body explore a pilot?',
    answer:
      'Campus administrators, student affairs offices, and student union safety representatives can review the Universities page and submit an inquiry form once backend routing is active, or inspect the platform architecture directly.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactValidated, setContactValidated] = useState(false);

  const handleQuickContact = (e: FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactValidated(false);

    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError('Please complete your name, email address, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }

    setContactValidated(true);
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#185ADB]">
                Personal safety technology for Nigerian tertiary institutions
              </p>
              <h1 className="mt-4 text-[clamp(2.25rem,4.1vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#17233A]">
                Helping every student move through campus with clarity and support.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-[1.65] text-[#4B5B73]">
                sAIve me is a personal safety platform combining emergency response workflows, consent-based location sharing, and AI-powered guidance through ARIA.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button size="lg" onClick={() => onNavigate('/register')}>
                  Register as a Student
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => onNavigate('/about')}
                >
                  Learn More
                </Button>
              </div>
              <p className="mt-5 text-sm text-[#4B5B73]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="font-medium text-[#185ADB] hover:text-[#1348B5] underline underline-offset-4"
                >
                  Login here
                </button>
              </p>
            </div>

            <div className="lg:col-span-6">
              <ImageWithFallback
                src={BRAND_ASSETS.heroCampusWalkway}
                alt="Students walking together along a modern Nigerian university campus walkway"
                aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full"
                className="min-h-[280px] rounded-2xl border border-[#E2E8F0]"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. The Safety Problem */}
      <section className="bg-[#F7F9FC] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="The Challenge"
            title="Why campus personal safety needs calmer, connected tools."
            description="Students across universities, polytechnics, and colleges navigate early classes, evening study sessions, and off-campus commutes—often relying on disconnected apps and manual phone calls when support is needed most."
          />

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E2E8F0] pt-10 md:grid-cols-3">
            {SAFETY_PROBLEMS.map((item) => (
              <div key={item.index}>
                <p className="font-mono text-xs font-medium text-[#185ADB] tabular-nums">
                  {item.index}
                </p>
                <h3 className="mt-2.5 text-lg font-semibold text-[#17233A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#4B5B73]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Solution */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Our Solution"
                title="Three layers working together for everyday student security."
                description="sAIve me brings personal safety preparation, coordinated emergency escalation, and responsible AI guidance into one platform built for real campus workflows."
              />

              <div className="mt-8 divide-y divide-[#E2E8F0] border-t border-b border-[#E2E8F0]">
                {SOLUTION_PILLARS.map((pillar) => (
                  <div key={pillar.label} className="py-5">
                    <p className="text-xs font-medium text-[#185ADB]">{pillar.label}</p>
                    <h3 className="mt-1 text-base font-semibold text-[#17233A]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4B5B73]">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <ImageWithFallback
                src={BRAND_ASSETS.studentSafetyMobile}
                alt="Nigerian university student holding her smartphone in a sunlit campus courtyard"
                aspectClass="aspect-[4/3]"
                className="rounded-2xl border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Main Features */}
      <section className="border-t border-[#E2E8F0] bg-[#F7F9FC] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              eyebrow="Main Features"
              title="Built around clear safety controls and staged deployment."
              description="Explore the core student capabilities currently architected for integration with Supabase and server-side AI services."
            />
            <Button
              variant="secondary"
              onClick={() => onNavigate('/features')}
              className="self-start md:self-auto"
            >
              View All Features
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {MAIN_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      feature.emergency
                        ? 'bg-[#FFF5F5] text-[#E53945]'
                        : 'bg-[#EAF2FF] text-[#185ADB]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-5 text-xs text-[#64748B]">{feature.phase}</p>
                  <h3 className="mt-1.5 text-base font-semibold text-[#17233A]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. How the Platform Works */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              eyebrow="How It Works"
              title="From campus setup to coordinated response."
              description="Each stage isolates student privacy while keeping authorised responders informed when an alert is intentionally raised."
            />
            <Button
              variant="secondary"
              onClick={() => onNavigate('/how-it-works')}
              className="self-start md:self-auto"
            >
              Read Full Process
            </Button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E2E8F0] pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.number}>
                <span className="font-mono text-sm font-medium text-[#185ADB] tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-[#17233A]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5B73]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Introduction to ARIA */}
      <section className="border-t border-[#E2E8F0] bg-[#EAF2FF]/60 py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ImageWithFallback
                src={BRAND_ASSETS.ariaAssistantVisual}
                alt="Minimalist cobalt blue and matte white optical glass representing ARIA safety guidance"
                aspectClass="aspect-[4/3]"
                className="rounded-2xl border border-[#D3E3FD]"
              />
            </div>

            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#185ADB]">Introducing ARIA</p>
              <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#17233A]">
                Calm, practical AI safety guidance designed with clear boundaries.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#4B5B73]">
                ARIA is sAIve me&apos;s dedicated AI safety assistant, architected to connect via a protected server-side OpenAI API endpoint. It helps students think ahead with commute checklists, situational awareness prompts, and post-incident guidance.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5B73]">
                Important boundary: ARIA does not replace campus security or emergency responders. Whenever imminent danger is described, ARIA is designed to immediately direct students to contact trusted people, campus security, or dial <span className="font-mono font-medium text-[#17233A] tabular-nums">112</span>.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button onClick={() => onNavigate('/student/aria')}>
                  Preview ARIA Workspace
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => onNavigate('/admin/aria')}
                >
                  Review Guardrails
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. University Partnership Section (No invented partnerships!) */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-[#185ADB]">
                University Partnerships
              </p>
              <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#17233A]">
                Open to collaborating with Nigerian universities, polytechnics, and colleges.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#4B5B73]">
                We are building sAIve me in partnership-ready stages and do not claim existing institutional endorsements prior to formal pilot agreements. Each campus receives its own isolated directory, safe-zone registry, and responder access rules.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button onClick={() => onNavigate('/universities')}>
                  Explore Institutional Model
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ImageWithFallback
                src={BRAND_ASSETS.campusEveningSecurity}
                alt="Well-lit Nigerian university campus walkway at twilight"
                aspectClass="aspect-[4/3]"
                className="rounded-2xl border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Frequently Asked Questions */}
      <section className="border-t border-[#E2E8F0] bg-[#F7F9FC] py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="FAQ"
            title="Common questions about sAIve me."
            description="Straightforward answers on platform readiness, privacy, ARIA boundaries, and campus collaboration."
            align="center"
          />

          <div className="mt-12 divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#F7F9FC] transition-colors"
                  >
                    <span className="text-[15px] font-semibold text-[#17233A]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#4B5B73] transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#185ADB]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[#4B5B73]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Contact Section */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeader
                eyebrow="Contact"
                title="Questions about the platform or campus readiness?"
                description="Send a message to start a discussion about student safety workflows, technical architecture, or institutional pilot planning."
              />
              <p className="mt-6 text-sm leading-relaxed text-[#4B5B73]">
                For active emergencies in Nigeria, call{' '}
                <span className="font-mono font-semibold text-[#17233A] tabular-nums">112</span>{' '}
                or contact your campus security unit directly.
              </p>
              <div className="mt-6">
                <Button variant="secondary" onClick={() => onNavigate('/contact')}>
                  Open Full Contact Page
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-7">
                <IntegrationNotice
                  title="Backend delivery not connected"
                  description="This quick contact form validates locally only and does not transmit data until Supabase or an email endpoint is connected."
                />

                <form onSubmit={handleQuickContact} noValidate className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="home-contact-name"
                        className="block text-sm font-medium text-[#17233A]"
                      >
                        Name
                      </label>
                      <input
                        id="home-contact-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Full name"
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="home-contact-email"
                        className="block text-sm font-medium text-[#17233A]"
                      >
                        Email
                      </label>
                      <input
                        id="home-contact-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="home-contact-message"
                      className="block text-sm font-medium text-[#17233A]"
                    >
                      Message
                    </label>
                    <textarea
                      id="home-contact-message"
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="Tell us about your inquiry..."
                      className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#17233A] placeholder:text-[#94A3B8] focus:border-[#185ADB] focus:outline-none"
                    />
                  </div>
                  {contactError && (
                    <p role="alert" className="text-sm font-medium text-[#C92A35]">
                      {contactError}
                    </p>
                  )}
                  {contactValidated && (
                    <p
                      role="status"
                      className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#17233A]"
                    >
                      Message format validated locally. No message was sent because the backend endpoint is not yet connected.
                    </p>
                  )}
                  <Button type="submit">Validate Inquiry</Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
