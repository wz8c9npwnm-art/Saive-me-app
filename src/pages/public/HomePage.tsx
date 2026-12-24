import { useState } from 'react';
import { ArrowRight, ChevronDown, PhoneCall } from 'lucide-react';
import type { AppRoute } from '../../app/routes';
import { BRAND_ASSETS } from '../../config/assets';
import { Button } from '../../components/shared/Button';
import { ImageWithFallback } from '../../components/shared/ImageWithFallback';
import { SectionHeader } from '../../components/shared/SectionHeader';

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
      'Students walking between libraries, lecture theatres, hostels, and off-campus housing often lack a simple way to keep trusted people informed.',
  },
  {
    index: '03',
    title: 'Inconsistent access to practical guidance',
    description:
      'In stressful moments, students benefit from calm, practical steps on who to contact, where to seek help, and how to reduce risk before travelling.',
  },
];

const SOLUTION_PILLARS = [
  {
    label: 'Awareness & Preparation',
    title: 'Practical personal safety mindset',
    description:
      'Encourages thoughtful planning around evening movement, trusted communication circles, and knowing official campus safety points.',
  },
  {
    label: 'Campus Collaboration',
    title: 'Built with tertiary communities in mind',
    description:
      'Designed around the real routines of Nigerian universities, polytechnics, and colleges of education.',
  },
  {
    label: 'Human Response First',
    title: 'Supporting — never replacing — responders',
    description:
      'Directs attention to trusted friends, family, campus security units, and official emergency services whenever help is needed.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Understand campus realities',
    description:
      'We focus on the movement patterns, evening lectures, hostel transitions, and commuting challenges faced by Nigerian students.',
  },
  {
    number: '02',
    title: 'Prioritise trusted communication',
    description:
      'Safety starts with clear, intentional habits—keeping loved ones informed and knowing official security contacts before travelling.',
  },
  {
    number: '03',
    title: 'Partner with institutions',
    description:
      'We welcome dialogue with student affairs offices, campus security teams, and student representatives before any campus initiative launches.',
  },
  {
    number: '04',
    title: 'Always escalate to verified help',
    description:
      'Technology is secondary to human safety. In any active emergency in Nigeria, students should call 112 or reach campus security directly.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is sAIve me?',
    answer:
      'sAIve me is a personal safety initiative designed for students in Nigerian tertiary institutions. This website shares information about our mission, approach to campus safety, privacy principles, and how institutions can start a conversation with us.',
  },
  {
    question: 'Is this website connected to live emergency services?',
    answer:
      'No. This is an informational website only and does not provide live emergency dispatch, messaging, or user accounts. In an active emergency in Nigeria, call 112 or contact your campus security unit directly.',
  },
  {
    question: 'Which institutions is sAIve me focused on?',
    answer:
      'sAIve me is designed with federal and state universities, polytechnics, and colleges of education in Nigeria in mind. We do not currently claim official partnerships with any institution.',
  },
  {
    question: 'How does sAIve me approach student privacy?',
    answer:
      'Privacy and consent sit at the centre of our philosophy. We do not collect student accounts, phone numbers, or location data through this website.',
  },
  {
    question: 'How can a university or student body learn more?',
    answer:
      'Campus representatives, student affairs offices, and student union leaders can review our Universities and Contact pages to learn how we approach institutional discussions.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-[#185ADB]">
                Personal safety initiative for Nigerian tertiary institutions
              </p>
              <h1 className="mt-4 text-[clamp(2.25rem,4.1vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#17233A]">
                Helping every student move through campus with clarity and support.
              </h1>
              <p className="mt-5 max-w-xl text-[17px] leading-[1.65] text-[#4B5B73]">
                sAIve me is focused on calmer, better-connected personal safety for students across universities, polytechnics, and colleges in Nigeria.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Button size="lg" onClick={() => onNavigate('/about')}>
                  Learn About Our Mission
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => onNavigate('/universities')}
                >
                  For Universities
                </Button>
              </div>
              <p className="mt-5 text-sm text-[#4B5B73]">
                In an active emergency in Nigeria, call{' '}
                <a
                  href="tel:112"
                  className="font-mono font-semibold text-[#C92A35] underline underline-offset-4 tabular-nums"
                >
                  112
                </a>{' '}
                or contact your campus security unit directly.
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
            title="Why campus personal safety needs calmer, clearer support."
            description="Students across universities, polytechnics, and colleges navigate early classes, evening study sessions, and off-campus commutes—often relying on fragmented communication when support matters most."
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

      {/* 3. Our Approach */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Our Approach"
                title="Three principles guiding our work for student safety."
                description="Everything we design puts student dignity, consent, and clear human escalation ahead of unnecessary complexity."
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

      {/* 4. How It Works (High-Level Conceptual Overview) */}
      <section className="border-t border-[#E2E8F0] bg-[#F7F9FC] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              eyebrow="How We Think About Safety"
              title="Thoughtful preparation, grounded in campus life."
              description="Our focus stays on practical habits, institutional dialogue, and clear emergency escalation."
            />
            <Button
              variant="secondary"
              onClick={() => onNavigate('/how-it-works')}
              className="self-start md:self-auto"
            >
              Read More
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

      {/* 5. University Collaboration */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-medium text-[#185ADB]">
                University Collaboration
              </p>
              <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#17233A]">
                Open to conversations with Nigerian universities, polytechnics, and colleges.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#4B5B73]">
                We do not claim existing institutional endorsements or partnerships prior to formal agreements. We believe campus safety initiatives work best when shaped closely with administrators, security leaders, and student communities.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button onClick={() => onNavigate('/universities')}>
                  Explore Institutional Overview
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

      {/* 6. FAQ */}
      <section className="border-t border-[#E2E8F0] bg-[#F7F9FC] py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="FAQ"
            title="Common questions about sAIve me."
            description="Clear answers on what this website provides, our privacy stance, and campus collaboration."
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

      {/* 7. Emergency & Contact Callout */}
      <section className="border-t border-[#E2E8F0] bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC] p-8 md:grid-cols-12 md:items-center md:p-10">
            <div className="md:col-span-7">
              <p className="text-sm font-medium text-[#185ADB]">Get in Touch</p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#17233A]">
                Questions about sAIve me or campus collaboration?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4B5B73]">
                Visit our contact page for general information, privacy notes, and guidance for tertiary institutions interested in future discussions.
              </p>
              <div className="mt-6">
                <Button onClick={() => onNavigate('/contact')}>
                  Visit Contact Page
                </Button>
              </div>
            </div>

            <div className="rounded-xl border border-[#FAD2D5] bg-[#FFF5F5] p-6 md:col-span-5">
              <div className="flex items-center gap-2 text-[#C92A35]">
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold">Emergency Reminder</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#17233A]">
                For immediate help anywhere in Nigeria, dial{' '}
                <a
                  href="tel:112"
                  className="font-mono font-bold text-[#C92A35] underline underline-offset-4 tabular-nums"
                >
                  112
                </a>{' '}
                or contact your campus security unit directly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
